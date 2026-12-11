from __future__ import annotations

from dataclasses import replace

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import Identity
from app.db.models import User, UserIdentity
from app.services.records import lock_identity


async def resolve_identity(db: AsyncSession, identity: Identity) -> Identity:
    """Resolve an external login subject to rebuild's permanent database user ID."""
    subject = identity.provider_subject or identity.user_id
    provider = identity.provider.strip().lower()
    if not provider or not subject:
        raise HTTPException(status_code=401, detail="Authentication identity missing")

    # Established mappings are read-only during request authentication. Taking
    # the same write lock and updating activity on every request serializes all
    # the concurrent reads used to load an account, delaying even /me behind them.
    known = (
        await db.execute(
            select(UserIdentity.user_id, User.id, User.deleted_at)
            .outerjoin(User, User.id == UserIdentity.user_id)
            .where(UserIdentity.provider == provider, UserIdentity.subject == subject)
        )
    ).first()
    if known is not None:
        _, user_id, deleted_at = known
        if user_id is None:
            raise HTTPException(status_code=409, detail="Authentication mapping is invalid")
        if deleted_at is not None:
            raise HTTPException(status_code=403, detail="This account has been deleted")
        return replace(identity, user_id=user_id, provider=provider, provider_subject=subject)

    # Only creating a legacy mapping needs serialization. Recheck after locking
    # because another request may have created it while this request waited.
    await lock_identity(db, "user_identities", provider, subject)
    mapping = await db.scalar(
        select(UserIdentity).where(
            UserIdentity.provider == provider,
            UserIdentity.subject == subject,
        )
    )
    if mapping is None:
        # Preserve legacy rows that used the provider subject as the user id, but
        # never provision a new rebuild account just because a provider session exists.
        user = await db.get(User, subject)
        if user is None:
            if provider == "local":
                user = User(
                    id=subject,
                    display_name="Local Learner",
                    username="local_learner",
                    profile={"role": "learner", "local": True},
                )
                db.add(user)
                try:
                    await db.flush()
                except Exception:
                    await db.rollback()
                    user = await db.get(User, subject)
            else:
                raise HTTPException(status_code=403, detail="This account is not authorized")
        if user is not None:
            existing_mapping = await db.scalar(
                select(UserIdentity).where(
                    UserIdentity.provider == provider,
                    UserIdentity.subject == subject,
                )
            )
            if existing_mapping is None:
                mapping = UserIdentity(user_id=user.id, provider=provider, subject=subject)
                db.add(mapping)
                try:
                    await db.flush()
                except Exception:
                    await db.rollback()
    else:
        user = await db.get(User, mapping.user_id)
        if user is None:
            raise HTTPException(status_code=409, detail="Authentication mapping is invalid")

    if user.deleted_at is not None:
        await db.rollback()
        raise HTTPException(status_code=403, detail="This account has been deleted")

    # Assigning the SQL expression keeps the database clock authoritative.
    mapping.last_seen_at = func.now()
    await db.commit()
    return replace(
        identity,
        user_id=user.id,
        provider=provider,
        provider_subject=subject,
    )

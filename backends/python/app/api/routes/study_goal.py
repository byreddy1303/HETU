from datetime import date

from fastapi import APIRouter, Depends

from app.api.deps import CurrentUser, DbDep
from app.api.routes.local_learning_engine import require_local_workspace
from app.services import study_goal as service

router = APIRouter(dependencies=[Depends(require_local_workspace)])


@router.get("")
async def status(identity: CurrentUser, db: DbDep):
    return await service.status(db, identity.user_id)


@router.put("")
async def save_goal(payload: service.GoalDraft, identity: CurrentUser, db: DbDep):
    result = await service.save_goal(db, identity.user_id, payload)
    await db.commit()
    return result


@router.get("/review-context")
async def review_context(identity: CurrentUser, db: DbDep, day: date | None = None):
    return await service.review_context(db, identity.user_id, day)


@router.post("/reviews")
async def save_review(payload: service.ReviewDraft, identity: CurrentUser, db: DbDep):
    result = await service.save_review(db, identity.user_id, payload)
    await db.commit()
    return result

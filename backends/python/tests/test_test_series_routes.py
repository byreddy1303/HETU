import json

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from app.api.deps import get_current_user
from app.api.routes import test_series as routes
from app.core.config import Settings, get_settings
from app.core.security import Identity
from app.services import pyq_catalog
from tests.test_local_test_bank import local_question

PNG = b"\x89PNG\r\n\x1a\n" + bytes(16)
FIRST = "local-test-series-demo:t1:q001"
SECOND = "local-test-series-demo:t1:q002"


def build_app(monkeypatch, tmp_path, *, reserved=False, extra_uid=None, environment="local"):
    monkeypatch.setenv("ENVIRONMENT", "local")
    monkeypatch.setenv("HETU_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(routes, "_INDEX_CACHE", None)
    first = local_question(id=FIRST)
    second = local_question(
        id=SECOND, number="2", html='<p><img src="/v1/test-series/assets/demo/t1/q002.png"></p>'
    )
    bank = pyq_catalog.build_catalog(
        manifest={"bankVersion": "v1"}, questions=[second, first], conflicting_ids=set()
    )
    monkeypatch.setattr(pyq_catalog, "load_catalog", lambda: bank)
    root = tmp_path / "test-series"
    (root / "assets" / "demo" / "t1").mkdir(parents=True)
    (root / "assets" / "demo" / "t1" / "q001.png").write_bytes(PNG)
    (tmp_path / "q001.png").write_bytes(PNG)
    (root / "assets" / "demo" / "escape").symlink_to(tmp_path, target_is_directory=True)
    uids = [FIRST, SECOND] + ([extra_uid] if extra_uid else [])
    index = {
        "version": 1,
        "source": "synthetic",
        "tests": [
            {
                "key": "demo/t1",
                "series": "demo",
                "testId": "t1",
                "questionUids": uids,
                "sections": [{"name": "Technical", "questionUids": uids}],
                "reserved": reserved,
                "reservedUntil": "2999-01-01" if reserved else None,
            }
        ],
    }
    (root / "tests.json").write_text(json.dumps(index))
    app = FastAPI()
    app.include_router(routes.router, prefix="/test-series")

    async def identity():
        return Identity(user_id="local_user")

    settings = Settings(environment=environment, database_url="sqlite+aiosqlite://")
    app.dependency_overrides[get_current_user] = identity
    app.dependency_overrides[get_settings] = lambda: settings
    return app


def client(app):
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://127.0.0.1")


@pytest.mark.asyncio
async def test_index_and_ordered_questions(monkeypatch, tmp_path):
    async with client(build_app(monkeypatch, tmp_path)) as http:
        listing = (await http.get("/test-series/tests")).json()
        test = listing["tests"][0]
        assert listing["bankVersion"] == "v1" and test["available"] and not test["reservedNow"]
        assert "questionUids" not in test
        assert test["sections"] == [{"name": "Technical", "questionCount": 2}]
        response = await http.get("/test-series/tests/demo/t1/questions")
        assert response.status_code == 200
        body = response.json()
        assert [q["id"] for q in body["questions"]] == [FIRST, SECOND]
        assert all(q["practiceReady"] for q in body["questions"])
        assert (await http.get("/test-series/tests/demo/missing/questions")).status_code == 404


@pytest.mark.asyncio
async def test_reserved_test_needs_explicit_opt_in(monkeypatch, tmp_path):
    async with client(build_app(monkeypatch, tmp_path, reserved=True)) as http:
        assert (await http.get("/test-series/tests")).json()["tests"][0]["reservedNow"]
        assert (await http.get("/test-series/tests/demo/t1/questions")).status_code == 423
        opened = await http.get("/test-series/tests/demo/t1/questions?allow_reserved=true")
        assert opened.status_code == 200


@pytest.mark.asyncio
async def test_unplayable_test_is_reported_not_served(monkeypatch, tmp_path):
    app = build_app(monkeypatch, tmp_path, extra_uid="local-test-series-demo:t1:q999")
    async with client(app) as http:
        assert (await http.get("/test-series/tests")).json()["tests"][0]["available"] is False
        assert (await http.get("/test-series/tests/demo/t1/questions")).status_code == 409


@pytest.mark.asyncio
async def test_assets_are_served_only_from_the_asset_folder(monkeypatch, tmp_path):
    async with client(build_app(monkeypatch, tmp_path)) as http:
        image = await http.get("/test-series/assets/demo/t1/q001.png")
        assert image.status_code == 200 and image.content == PNG
        assert image.headers["content-type"] == "image/png"
        assert "max-age" in image.headers["cache-control"]
        for path in (
            "/test-series/assets/demo/escape/q001.png",
            "/test-series/assets/demo/%2E%2E/q001.png",
            "/test-series/assets/demo/t1/%2E%2E%2F%2E%2E%2Fq001.png",
            "/test-series/assets/DEMO/t1/q001.png",
            "/test-series/assets/demo/t1/x001.png",
            "/test-series/assets/demo/t1/q002.png",
        ):
            assert (await http.get(path)).status_code == 404, path


@pytest.mark.asyncio
async def test_routes_exist_only_in_the_local_workspace(monkeypatch, tmp_path):
    async with client(build_app(monkeypatch, tmp_path, environment="test")) as http:
        assert (await http.get("/test-series/tests")).status_code == 403
        assert (await http.get("/test-series/assets/demo/t1/q001.png")).status_code == 403


@pytest.mark.asyncio
async def test_missing_index_is_a_clear_404(monkeypatch, tmp_path):
    app = build_app(monkeypatch, tmp_path)
    (tmp_path / "test-series" / "tests.json").unlink()
    async with client(app) as http:
        response = await http.get("/test-series/tests")
        assert response.status_code == 404 and "imported" in response.json()["detail"]

from tests.helpers import MANAGER, login, logout


async def test_anonymous_request_is_rejected(client):
    response = await client.get("/api/me")
    assert response.status_code == 401
    assert response.json()["code"] == "UNAUTHENTICATED"


async def test_bad_credentials_are_rejected(client):
    response = await client.post(
        "/api/auth/login", json={"email": MANAGER, "password": "wrong-password"}
    )
    assert response.status_code == 401
    assert response.json()["code"] == "INVALID_CREDENTIALS"


async def test_logout_invalidates_the_session(client):
    await login(client)
    await logout(client)

    response = await client.get("/api/me")
    assert response.status_code == 401


async def test_validation_errors_use_the_shared_envelope(client):
    await login(client)
    response = await client.post("/api/incidents", json={"category": "Propreté"})
    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "VALIDATION_ERROR"
    assert body["details"]["errors"]


async def test_resident_cannot_read_another_site_incident(client):
    await login(client, "resident@3essas.test")
    response = await client.get("/api/incidents/INC-2026-0145")  # ANDALOUS
    assert response.status_code == 404

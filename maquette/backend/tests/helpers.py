from httpx import AsyncClient

PASSWORD = "demo1234"

MANAGER = "gestionnaire@3essas.test"
GUARD = "gardien@3essas.test"
PARKING_AGENT = "parking@3essas.test"
RESIDENT = "resident@3essas.test"
ADMIN = "admin@3essas.test"


async def login(client: AsyncClient, email: str = MANAGER) -> AsyncClient:
    response = await client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text
    return client


async def logout(client: AsyncClient) -> None:
    assert (await client.post("/api/auth/logout")).status_code == 204


async def declare_incident(client: AsyncClient, site: str = "ORANGERS") -> dict:
    response = await client.post(
        "/api/incidents",
        json={
            "category": "Propreté",
            "priority": "Moyenne",
            "siteCode": site,
            "zone": "Parking",
            "description": "Test smoke — conteneurs renversés",
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


async def transition(client: AsyncClient, ref: str, to: str, **extra):
    return await client.post(f"/api/incidents/{ref}/transitions", json={"to": to, **extra})

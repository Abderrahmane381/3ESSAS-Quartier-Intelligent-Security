from app.core.db import SessionLocal
from app.enums import IncidentStatus
from app.generate import generate
from tests.helpers import RESIDENT, login


async def _generate(**kwargs) -> dict:
    async with SessionLocal() as session:
        return await generate(session, **kwargs)


async def test_sites_endpoint_returns_the_referential(client):
    await login(client)
    sites = (await client.get("/api/sites")).json()
    assert {site["code"] for site in sites} == {"ORANGERS", "ANDALOUS", "PALMIERS"}
    assert all(site["name"].startswith("Résidence") for site in sites)


async def test_generator_ingests_the_requested_volumes(client):
    summary = await _generate(
        random_seed=3,
        incidents=12,
        residents=5,
        shifts=6,
        missions=4,
        history=5,
        requests=4,
        pointages=3,
    )
    assert summary["incidents"] == 12

    await login(client)
    incidents = (await client.get("/api/incidents", params={"limit": 200})).json()
    assert len(incidents) == 12

    valid_statuses = {status.value for status in IncidentStatus}
    assert {incident["status"] for incident in incidents} <= valid_statuses

    agents = {agent["code"]: agent["site"] for agent in (await client.get("/api/agents")).json()}
    for incident in incidents:
        if incident["agentCode"]:
            assert agents[incident["agentCode"]] == incident["site"]

    residents = (await client.get("/api/residents", params={"limit": 200})).json()
    assert len(residents) == 5


async def test_generated_resident_account_still_has_a_profile(client):
    await _generate(random_seed=11, residents=4)

    await login(client, RESIDENT)
    residents = (await client.get("/api/residents")).json()
    assert len(residents) == 1
    assert residents[0]["code"] == "RES-001"


async def test_planning_endpoints_serve_generated_rows(client):
    await _generate(random_seed=5, incidents=4, shifts=6, missions=4, pointages=5)
    await login(client)

    shifts = (await client.get("/api/shifts")).json()
    assert shifts and all(shift["site"] in {"ORANGERS", "ANDALOUS", "PALMIERS"} for shift in shifts)
    assert all(shift["agentCode"] and shift["label"] for shift in shifts)

    missions = (await client.get("/api/missions")).json()
    assert len(missions) == 4
    assert all(mission["site"] in {"ORANGERS", "ANDALOUS", "PALMIERS"} for mission in missions)

    pointages = (await client.get("/api/pointage")).json()
    assert len(pointages) == 5


async def test_generator_is_deterministic_for_a_seed(client):
    await _generate(random_seed=42, incidents=8, residents=3)
    await login(client)
    first = [
        (item["ref"], item["status"], item["priority"])
        for item in (await client.get("/api/incidents")).json()
    ]

    await _generate(random_seed=42, incidents=8, residents=3)
    second = [
        (item["ref"], item["status"], item["priority"])
        for item in (await client.get("/api/incidents")).json()
    ]

    assert first == second

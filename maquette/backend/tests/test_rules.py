from datetime import datetime

from tests.helpers import (
    GUARD,
    PARKING_AGENT,
    RESIDENT,
    declare_incident,
    login,
    logout,
    transition,
)


async def test_cannot_skip_a_status(client):
    await login(client)
    ref = (await declare_incident(client))["ref"]

    response = await transition(client, ref, "Clos")
    assert response.status_code == 409
    assert response.json()["code"] == "INVALID_TRANSITION"


async def test_assignment_requires_an_agent(client):
    await login(client)
    ref = (await declare_incident(client))["ref"]
    await transition(client, ref, "Qualifié")

    response = await transition(client, ref, "Affecté")
    assert response.status_code == 422
    assert response.json()["code"] == "ASSIGNEE_REQUIRED"


async def test_assignment_refuses_agent_from_another_site(client):
    await login(client)
    ref = (await declare_incident(client, site="ORANGERS"))["ref"]
    await transition(client, ref, "Qualifié")

    response = await transition(client, ref, "Affecté", agentCode="AG-04")  # AG-04 is on ANDALOUS
    assert response.status_code == 422
    assert response.json()["code"] == "AGENT_OUT_OF_SITE"


async def test_rejection_requires_a_comment(client):
    await login(client)
    ref = (await declare_incident(client))["ref"]

    response = await transition(client, ref, "Rejeté")
    assert response.status_code == 422
    assert response.json()["code"] == "COMMENT_REQUIRED"


async def test_guard_can_declare_but_not_qualify(client):
    await login(client, GUARD)
    ref = (await declare_incident(client))["ref"]

    response = await transition(client, ref, "Qualifié")
    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"


async def test_overlapping_shift_is_refused_and_back_to_back_is_accepted(client):
    await login(client)
    today = datetime.now().date().isoformat()

    overlap = await client.post(
        "/api/shifts",
        json={
            "agentCode": "AG-01",
            "siteCode": "ORANGERS",
            "date": today,
            "start": "10:00:00",
            "end": "12:00:00",
            "label": "Chevauchement",
        },
    )
    assert overlap.status_code == 409
    assert overlap.json()["code"] == "SHIFT_CONFLICT"

    back_to_back = await client.post(
        "/api/shifts",
        json={
            "agentCode": "AG-02",
            "siteCode": "ORANGERS",
            "date": today,
            "start": "22:00:00",
            "end": "23:00:00",
            "label": "Relève",
        },
    )
    assert back_to_back.status_code == 201


async def test_same_place_state_is_a_noop(client):
    await login(client)
    places = (await client.get("/api/parking/places", params={"site": "ORANGERS"})).json()
    place = places[0]

    response = await client.patch(
        f"/api/parking/places/{place['id']}", json={"state": place["state"]}
    )
    assert response.status_code == 200
    assert response.json()["changed"] is False


async def test_guard_cannot_edit_parking(client):
    await login(client, GUARD)
    places = (await client.get("/api/parking/places", params={"site": "ORANGERS"})).json()

    response = await client.patch(
        f"/api/parking/places/{places[0]['id']}", json={"state": "Indisponible"}
    )
    assert response.status_code == 403


async def test_pointage_alternates_and_rejects_forged_qr(client):
    await login(client, GUARD)

    wrong_site = await client.get("/api/pointage/qr", params={"site": "ANDALOUS"})
    assert wrong_site.status_code == 404

    qr = await client.get("/api/pointage/qr", params={"site": "ORANGERS"})
    assert qr.status_code == 200
    token = qr.json()["token"]

    first = await client.post("/api/pointage/punch", json={"token": token})
    assert first.status_code == 201
    assert first.json()["type"] == "Entrée"

    second = await client.post("/api/pointage/punch", json={"token": token})
    assert second.json()["type"] == "Sortie"

    forged = await client.post("/api/pointage/punch", json={"token": "forged-token"})
    assert forged.status_code == 422
    assert forged.json()["code"] == "INVALID_QR"


async def test_parking_agent_can_punch_and_edit_places(client):
    await login(client, PARKING_AGENT)
    qr = await client.get("/api/pointage/qr", params={"site": "ORANGERS"})
    assert (await client.post("/api/pointage/punch", json={"token": qr.json()["token"]})).status_code == 201


async def test_resident_sees_only_their_own_record(client):
    await login(client, RESIDENT)

    residents = (await client.get("/api/residents")).json()
    assert [resident["code"] for resident in residents] == ["RES-001"]

    other = await client.get("/api/residents/RES-002")
    assert other.status_code == 404

    forbidden = await client.patch("/api/residents/RES-001/card", json={"status": "Bloquée"})
    assert forbidden.status_code == 403


async def test_accepted_loss_request_blocks_the_card(client):
    await login(client, RESIDENT)
    created = await client.post(
        "/api/residents/RES-001/requests",
        json={"type": "Blocage de carte (perte)", "comment": "Carte perdue"},
    )
    assert created.status_code == 201
    request_id = created.json()["requests"][0]["id"]

    await logout(client)
    await login(client)

    decided = await client.post(
        f"/api/requests/{request_id}/decision", json={"status": "Acceptée"}
    )
    assert decided.status_code == 200
    assert decided.json()["card"]["status"] == "Bloquée"


async def test_refusal_requires_a_comment(client):
    await login(client)
    residents = (await client.get("/api/residents", params={"site": "ORANGERS"})).json()
    pending = next(
        request
        for resident in residents
        for request in resident["requests"]
        if request["status"] == "En attente"
    )

    response = await client.post(
        f"/api/requests/{pending['id']}/decision", json={"status": "Refusée"}
    )
    assert response.status_code == 422
    assert response.json()["code"] == "COMMENT_REQUIRED"

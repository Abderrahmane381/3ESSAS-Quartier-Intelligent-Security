from tests.helpers import MANAGER, declare_incident, login, transition


async def test_health_reports_database(client):
    response = await client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


async def test_login_returns_role_modules_and_home(client):
    response = await client.post(
        "/api/auth/login", json={"email": MANAGER, "password": "demo1234"}
    )
    body = response.json()
    assert body["user"]["role"] == "gestionnaire"
    assert body["homePath"] == "/tableau-de-bord"
    assert "parking" in body["modules"]
    assert response.cookies.get("3essas_session")


async def test_incident_full_lifecycle(client):
    await login(client)
    incident = await declare_incident(client)
    assert incident["status"] == "Nouveau"
    ref = incident["ref"]

    assert (await transition(client, ref, "Qualifié")).status_code == 200
    assigned = await transition(client, ref, "Affecté", agentCode="AG-02", comment="Ronde")
    assert assigned.status_code == 200
    assert assigned.json()["agentCode"] == "AG-02"
    assert "Affecté à S. Exemple" in assigned.json()["events"][-1]["comment"]

    assert (await transition(client, ref, "En cours")).status_code == 200
    assert (await transition(client, ref, "Vérifié")).status_code == 200

    closed = await transition(client, ref, "Clos")
    assert closed.status_code == 200
    assert closed.json()["status"] == "Clos"
    assert [event["status"] for event in closed.json()["events"]] == [
        "Nouveau",
        "Qualifié",
        "Affecté",
        "En cours",
        "Vérifié",
        "Clos",
    ]


async def test_parking_state_change_writes_history(client):
    await login(client)
    places = (await client.get("/api/parking/places", params={"site": "ORANGERS"})).json()
    place = next(item for item in places if item["state"] == "Libre")

    changed = await client.patch(
        f"/api/parking/places/{place['id']}",
        json={"state": "Indisponible", "reason": "Test smoke"},
    )
    assert changed.status_code == 200
    assert changed.json()["changed"] is True
    assert changed.json()["place"]["state"] == "Indisponible"

    history = (await client.get("/api/parking/history", params={"site": "ORANGERS"})).json()
    assert any(entry["placeCode"] == place["code"] and entry["reason"] == "Test smoke" for entry in history)


async def test_dashboard_aggregates_seeded_data(client):
    await login(client)
    response = await client.get("/api/dashboard", params={"period": "7d"})
    assert response.status_code == 200
    body = response.json()

    assert body["parking"]["total"] == 38
    assert body["parking"]["libre"] + body["parking"]["occupee"] + body["parking"]["indisponible"] == 38
    assert body["incidents"]["open"] >= 1
    assert body["shiftsToday"] >= 1
    assert isinstance(body["recentActivity"], list)


async def test_assistant_answers_with_source_and_refuses_without(client):
    await login(client)

    answered = await client.post("/api/assistant/ask", json={"question": "Comment déclarer un incident ?"})
    assert answered.status_code == 200
    assert answered.json()["status"] == "answered"
    assert answered.json()["sources"][0]["reference"] == "PROC-INC-02, §2"

    refused = await client.post("/api/assistant/ask", json={"question": "Quel temps fera-t-il demain ?"})
    assert refused.json()["status"] == "refused"

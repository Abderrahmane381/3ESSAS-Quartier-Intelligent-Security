"""End-to-end smoke test against a running API (stdlib only).

    uv run --directory maquette/backend python -m uvicorn app.main:app --port 8000
    python3 maquette/backend/scripts/smoke_api.py

It mirrors what the front-end store loads, then exercises a few writes.
"""

import json
import sys
import urllib.error
import urllib.request
from http.cookiejar import CookieJar

BASE = "http://127.0.0.1:8000/api"
PASSWORD = "demo1234"


def make_client():
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(CookieJar()))


def call(client, path, payload=None, method=None):
    data = json.dumps(payload).encode() if payload is not None else None
    request = urllib.request.Request(
        BASE + path,
        data=data,
        method=method or ("POST" if data is not None else "GET"),
        headers={"content-type": "application/json"},
    )
    with client.open(request) as response:
        body = response.read()
    return json.loads(body) if body else None


def login(client, email):
    return call(client, "/auth/login", {"email": email, "password": PASSWORD})


def main() -> int:
    failures: list[str] = []

    def check(label, condition):
        print(("  ok   " if condition else "  FAIL ") + label)
        if not condition:
            failures.append(label)

    # 1. What the store loads after login.
    manager = make_client()
    me = login(manager, "gestionnaire@3essas.test")
    check("login returns a role + modules", me["user"]["role"] == "gestionnaire" and "parking" in me["modules"])

    sites = call(manager, "/sites")
    agents = call(manager, "/agents")
    incidents = call(manager, "/incidents?limit=500")
    shifts = call(manager, "/shifts")
    missions = call(manager, "/missions")
    pointages = call(manager, "/pointage?limit=200")
    zones = call(manager, "/parking/zones")
    places = call(manager, "/parking/places")
    history = call(manager, "/parking/history?limit=200")
    residents = call(manager, "/residents")

    check(f"sites = {len(sites)}", len(sites) == 3)
    check(f"agents = {len(agents)}", len(agents) >= 5)
    check(f"incidents = {len(incidents)}", len(incidents) >= 30)
    check(f"shifts = {len(shifts)}", len(shifts) >= 20)
    check(f"missions = {len(missions)}", len(missions) >= 15)
    check(f"pointages = {len(pointages)}", len(pointages) >= 15)
    check(f"zones = {len(zones)}", len(zones) == 4)
    check(f"places = {len(places)}", len(places) == 38)
    check(f"place history = {len(history)}", len(history) >= 30)
    check(f"residents = {len(residents)}", len(residents) >= 10)

    site_codes = {site["code"] for site in sites}
    check("cases use site codes", all(incident["site"] in site_codes for incident in incidents))
    agents_by_code = {agent["code"]: agent["site"] for agent in agents}
    check(
        "assigned agents belong to the incident site",
        all(
            incident["agentCode"] is None
            or agents_by_code.get(incident["agentCode"]) == incident["site"]
            for incident in incidents
        ),
    )
    check("dashboard aggregates", call(manager, "/dashboard?period=30d")["parking"]["total"] == 38)
    check("assistant answers", call(manager, "/assistant/ask", {"question": "Comment declarer un incident ?"})["status"] == "answered")

    # 2. Guard: QR + punch alternation.
    guard = make_client()
    login(guard, "gardien@3essas.test")
    qr = call(guard, "/pointage/qr?site=ORANGERS")
    first = call(guard, "/pointage/punch", {"token": qr["token"]})
    second = call(guard, "/pointage/punch", {"token": qr["token"]})
    check("punch alternates Entrée/Sortie", {first["type"], second["type"]} == {"Entrée", "Sortie"})

    # 3. Parking agent: update a place.
    parking = make_client()
    login(parking, "parking@3essas.test")
    target = next(place for place in call(parking, "/parking/places?site=ORANGERS") if place["state"] == "Libre")
    updated = call(parking, f"/parking/places/{target['id']}", {"state": "Indisponible", "reason": "smoke"}, method="PATCH")
    check("place state updated", updated["changed"] is True and updated["place"]["state"] == "Indisponible")

    # 4. Resident: scoped read + request.
    resident = make_client()
    login(resident, "resident@3essas.test")
    own = call(resident, "/residents")
    check("resident sees only their record", len(own) == 1)
    created = call(
        resident,
        f"/residents/{own[0]['code']}/requests",
        {"type": "Renouvellement de carte", "comment": "smoke"},
    )
    check("resident creates a request", created["requests"][0]["status"] == "En attente")

    # 5. Refusals keep their contract.
    own_incident = call(
        resident,
        "/incidents",
        {
            "category": "Propreté",
            "priority": "Haute",
            "siteCode": "ORANGERS",
            "zone": "Parking",
            "description": "Incident déclaré par le test de fumée.",
        },
    )
    try:
        call(resident, f"/incidents/{own_incident['ref']}/transitions", {"to": "Qualifié"})
        check("resident cannot qualify an incident", False)
    except urllib.error.HTTPError as error:
        check("resident cannot qualify an incident", error.code == 403)

    print()
    if failures:
        print(f"FAILED: {len(failures)} check(s)")
        return 1
    print("All smoke checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""Exercise the API with in-memory provider substitutes. No keys required."""

import os

os.environ["RETRACE_OFFLINE"] = "1"
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from fastapi.testclient import TestClient
import database as db
import decision_service as service
from main import app
from seed_data import seed

bank = {}


def store(text, key):
    bank[key] = text
    return "stored"


def recall(query):
    return [
        v
        for v in bank.values()
        if "rain reduced riders" in v.lower() and "rain" in query.lower()
    ]


def advise(payload):
    return {"summary": "Mock advice", "recommendations": [], "recommended_plan": None}


def verify():
    proposal = dict(
        title="Rain test",
        description="Rain expected tomorrow",
        expected_orders=100,
        kitchen_capacity=150,
        delivery_capacity=120,
        inventory_capacity=100,
        average_order_value=280,
    )
    with (
        TemporaryDirectory() as folder,
        patch.object(db, "DATABASE_PATH", Path(folder) / "test.db"),
        patch.multiple(
            service,
            configured=lambda name: True,
            store=store,
            recall=recall,
            advise=advise,
        ),
    ):
        with TestClient(app) as client:
            seed()
            seed()
            assert len(db.get_memories()) == len(bank) == 15
            first = client.post("/analyze", json=proposal).json()
            assert not first["memory_used"]
            outcome = dict(
                decision_id=first["decision_id"],
                actual_orders=100,
                completed_orders=80,
                cancelled_orders=20,
                outcome="Rain reduced riders",
                lesson="Confirm riders during rainfall",
            )
            assert (
                client.post("/outcome", json=outcome).json()["hindsight_status"]
                == "stored"
            )
        with TestClient(app) as client:
            assert len(client.get("/outcomes").json()["outcomes"]) == 1
            off = client.post("/analyze", json=dict(proposal, use_memory=False)).json()
            on = client.post("/analyze", json=proposal).json()
            assert not off["historical_context"] and on["memory_used"]
            assert off["analysis"] == on["analysis"]
            assert "Confirm riders" in on["historical_context"][0]
            with patch.object(service, "advise", side_effect=ValueError):
                assert (
                    client.post("/analyze", json=proposal).json()["ai_status"]
                    == "failed"
                )
        print("PASS - simulated provider integration")


if __name__ == "__main__":
    verify()

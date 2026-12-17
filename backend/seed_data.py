"""Seed only the historical incidents. Repeating a seed uses stable document IDs."""

import json
from pathlib import Path
import database as db
from main import sync_record
from decision_service import configured


def seed():
    db.initialize_database()
    path = Path(__file__).resolve().parent.parent / "data" / "incidents.json"
    for record in json.loads(path.read_text(encoding="utf-8")):
        title = f"{record['incident_id']} · {record['event']}"
        body = " | ".join(f"{k}: {v}" for k, v in record.items())
        with db.connection() as conn:
            row = conn.execute(
                "SELECT id FROM memories WHERE title=? AND description=?", (title, body)
            ).fetchone()
            mid = (
                row[0]
                if row
                else conn.execute(
                    "INSERT INTO memories(title,description,category) VALUES (?,?,?)",
                    (title, body, record["category"]),
                ).lastrowid
            )
        print(
            record["incident_id"],
            "SQLite",
            mid,
            "Hindsight",
            sync_record(mid),
            flush=True,
        )


if __name__ == "__main__":
    import sys

    if "--create-bank" in sys.argv:
        if not configured("HINDSIGHT"):
            sys.exit("Set HINDSIGHT_API_KEY first")
        from memory_service import _get_client, _HINDSIGHT_BANK_ID

        _get_client().create_bank(bank_id=_HINDSIGHT_BANK_ID, name="DeccanBites")
    seed()

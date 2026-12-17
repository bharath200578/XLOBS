import json
import sqlite3
from contextlib import contextmanager, closing
from pathlib import Path

DATABASE_PATH = Path(__file__).with_name("retrace_v2.db")


@contextmanager
def connection():
    with closing(sqlite3.connect(DATABASE_PATH, timeout=5)) as db:
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        with db:
            yield db


def initialize_database():
    with connection() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY, title TEXT, description TEXT, category TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS decisions (
            id INTEGER PRIMARY KEY, parent_id INTEGER REFERENCES decisions(id),
            inputs TEXT NOT NULL, analysis TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS outcomes (
            id INTEGER PRIMARY KEY, decision_id INTEGER NOT NULL REFERENCES decisions(id),
            details TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
        """)


def add_memory(data):
    with connection() as db:
        return db.execute(
            "INSERT INTO memories(title,description,category) VALUES (?,?,?)",
            (data.title, data.description, data.category)).lastrowid


def get_memories():
    with connection() as db:
        return [dict(r) for r in db.execute("SELECT * FROM memories ORDER BY id DESC")]


def add_decision(data, analysis, parent_id=None):
    with connection() as db:
        return db.execute(
            "INSERT INTO decisions(parent_id,inputs,analysis) VALUES (?,?,?)",
            (parent_id, data.model_dump_json(), json.dumps(analysis))).lastrowid


def get_decision(decision_id):
    with connection() as db:
        row = db.execute("SELECT * FROM decisions WHERE id=?", (decision_id,)).fetchone()
        if row:
            return json.loads(row["inputs"]), json.loads(row["analysis"])


def get_decisions():
    with connection() as db:
        result = []
        for row in db.execute("SELECT * FROM decisions ORDER BY id DESC"):
            inputs = json.loads(row["inputs"])
            inputs["average_order_value"] = float(inputs["average_order_value"])
            result.append({"id": row["id"], "parent_id": row["parent_id"],
                           "created_at": row["created_at"], **inputs,
                           **json.loads(row["analysis"])})
        return result


def add_outcome(data):
    with connection() as db:
        return db.execute("INSERT INTO outcomes(decision_id,details) VALUES (?,?)",
                          (data.decision_id, data.model_dump_json())).lastrowid

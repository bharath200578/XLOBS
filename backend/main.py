import json
import decision_service as service
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import database as db
from schemas import MemoryCreate, DecisionCreate, ReconsiderRequest, OutcomeCreate
from risk_engine import analyze_capacity
from rescue_engine import generate_rescue_plans


@asynccontextmanager
async def lifespan(app):
    db.initialize_database()
    yield


app = FastAPI(title="RETRACE AI", version="2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def home():
    return {"project": "RETRACE AI", "status": "running"}


@app.get("/health")
def health():
    with db.connection() as conn:
        conn.execute("SELECT id FROM decisions LIMIT 1")
    return {
        "backend": "healthy",
        "database": "SQLite",
        "groq_configured": service.configured("GROQ"),
        "hindsight_configured": service.configured("HINDSIGHT"),
    }


@app.post("/memory")
def create_memory(memory: MemoryCreate):
    mid = db.add_memory(memory)
    return {"memory_id": mid, "storage": "SQLite", "hindsight_status": sync_record(mid)}


def sync_record(mid):
    import hashlib

    with db.connection() as conn:
        row = conn.execute("SELECT * FROM memories WHERE id=?", (mid,)).fetchone()
    if not row:
        raise HTTPException(404, "Memory not found")
    text = f"{row['title']} ({row['category']}) — {row['description']}"
    return service.store(text, "retrace-" + hashlib.sha256(text.encode()).hexdigest())


@app.post("/memory/{mid}/sync")
def retry_memory(mid: int):
    return {"hindsight_status": sync_record(mid)}


@app.get("/memory")
def list_memories():
    return {"memories": db.get_memories()}


def evaluate(data, parent_id=None):
    values = data.model_dump(exclude={"title", "description", "use_memory"})
    analysis = analyze_capacity(**values)
    plans = generate_rescue_plans(**values)
    extra = service.insights(data, analysis, plans)
    decision_id = db.add_decision(data, {**analysis, **extra}, parent_id)
    return dict(decision_id=decision_id, analysis=analysis, rescue_plans=plans, **extra)


@app.post("/analyze")
def analyze(decision: DecisionCreate):
    return evaluate(decision)


def require_decision(decision_id):
    record = db.get_decision(decision_id)
    if record is None:
        raise HTTPException(404, "Decision not found")
    return record


@app.post("/reconsider")
def reconsider(request: ReconsiderRequest):
    inputs, previous = require_decision(request.decision_id)
    inputs.update(request.model_dump(exclude={"decision_id"}, exclude_none=True))
    result = evaluate(DecisionCreate(**inputs), request.decision_id)
    result["previous_decision_id"] = request.decision_id
    result["previous"] = previous
    result["updated"] = result.pop("analysis")
    return result


@app.post("/outcome")
def outcome(data: OutcomeCreate):
    inputs, analysis = require_decision(data.decision_id)
    pending = data.actual_orders - data.completed_orders - data.cancelled_orders
    if pending < 0:
        raise HTTPException(400, "Completed plus cancelled exceeds actual orders")

    text = json.dumps(
        {
            "proposal": inputs,
            "capacity_risk": analysis["risk_level"],
            "confirmed_outcome": data.model_dump(mode="json"),
        },
        ensure_ascii=False,
    )
    memory = MemoryCreate(
        title=f"Outcome for decision {data.decision_id}",
        category="outcome",
        description=text,
    )
    with db.connection() as conn:
        oid = conn.execute(
            "INSERT INTO outcomes(decision_id,details) VALUES (?,?)",
            (data.decision_id, data.model_dump_json()),
        ).lastrowid
        mid = conn.execute(
            "INSERT INTO memories(title,description,category) VALUES (?,?,?)",
            (memory.title, memory.description, memory.category),
        ).lastrowid
    return dict(
        outcome_id=oid,
        pending_orders=pending,
        memory_id=mid,
        lesson_for_hindsight=data.lesson,
        storage="SQLite",
        hindsight_status=sync_record(mid),
    )


@app.get("/outcomes")
def outcomes():
    with db.connection() as conn:
        return {
            "outcomes": [
                dict(id=r["id"], created_at=r["created_at"], **json.loads(r["details"]))
                for r in conn.execute("SELECT * FROM outcomes ORDER BY id DESC")
            ]
        }


@app.get("/decisions")
def list_decisions():
    return {"decisions": db.get_decisions()}

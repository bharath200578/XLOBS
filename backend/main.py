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
    allow_methods=["GET", "POST"], allow_headers=["Content-Type"]
)


@app.get("/")
def home():
    return {"project": "RETRACE AI", "status": "running"}


@app.get("/health")
def health():
    with db.connection() as conn:
        conn.execute("SELECT id FROM decisions LIMIT 1")
    return {"backend": "healthy", "database": "SQLite", "ai": "not_connected"}


@app.post("/memory")
def create_memory(memory: MemoryCreate):
    # Member 1 can retain the record in Hindsight after saving it locally.
    return {"memory_id": db.add_memory(memory), "storage": "SQLite"}


@app.get("/memory")
def list_memories():
    return {"memories": db.get_memories()}


def evaluate(data, parent_id=None):
    values = data.model_dump(exclude={"title", "description", "use_memory"})
    analysis = analyze_capacity(**values)
    plans = generate_rescue_plans(**values)
    # Member 1: recall only if requested. Pass verified calculations to Groq.
    return {
        "decision_id": db.add_decision(data, analysis, parent_id),
        "analysis": analysis, "rescue_plans": plans,
        "memory_requested": data.use_memory, "memory_enabled": False,
        "historical_context": []
    }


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
    require_decision(data.decision_id)
    pending = data.actual_orders - data.completed_orders - data.cancelled_orders
    if pending < 0:
        raise HTTPException(400, "Completed plus cancelled exceeds actual orders")
    # Member 1: retain the lesson together with the decision and outcome.
    return {"outcome_id": db.add_outcome(data), "pending_orders": pending,
            "lesson_for_hindsight": data.lesson, "storage": "SQLite"}


@app.get("/decisions")
def list_decisions():
    return {"decisions": db.get_decisions()}

import os
os.environ["RETRACE_OFFLINE"]="1"
from tempfile import TemporaryDirectory
from pathlib import Path
from fastapi.testclient import TestClient
import database
from main import app

proposal = dict(title="Influencer campaign", description="Promote biryani tomorrow",
                expected_orders=1200, kitchen_capacity=800, delivery_capacity=700,
                inventory_capacity=1000, average_order_value=280, use_memory=True)

with TemporaryDirectory() as folder:
    database.DATABASE_PATH = Path(folder) / "check.db"
    with TestClient(app) as c:
        def post(path, **data):
            r = c.post(path, json=data)
            assert r.status_code == 200, r.text
            return r.json()

        assert c.get("/health").status_code == 200
        assert c.get("/").status_code == 200
        post("/memory", title="Earlier campaign", description="Too many orders")
        assert len(c.get("/memory").json()["memories"]) == 1
        result = post("/analyze", **proposal)
        a = result["analysis"]
        assert a["gross_order_value_at_risk"] == 140000
        assert a["primary_bottlenecks"] == ["delivery"]
        assert a["capacity_coverage_percent"] == 58.33
        assert [p["target_orders"] for p in result["rescue_plans"]] == [700,950,1200]
        assert not result["memory_enabled"]
        r = post("/reconsider", decision_id=1, kitchen_capacity=1300)
        assert r["updated"]["orders_at_risk"] == 500
        r = post("/reconsider", decision_id=r["decision_id"],
                 inventory_capacity=1300, delivery_capacity=1300)
        assert r["updated"]["capacity_coverage_percent"] == 100 and not r["rescue_plans"]
        record = dict(decision_id=r["decision_id"], actual_orders=900, completed_orders=750,
                      cancelled_orders=100, outcome="Rain delayed riders", lesson="Check rain")
        assert post("/outcome", **record)["pending_orders"] == 50
        assert c.post("/outcome", json=dict(record,actual_orders=500)).status_code == 400
        assert c.post("/analyze", json=dict(proposal,expected_orders=-1)).status_code == 422
        assert c.post("/reconsider", json={"decision_id":99,"kitchen_capacity":1}).status_code == 404
        assert c.post("/reconsider", json={"decision_id":1}).status_code == 422
        z = post("/analyze", **dict(proposal,delivery_capacity=0,kitchen_capacity=0))
        assert len(z["analysis"]["primary_bottlenecks"]) == 2
        assert z["rescue_plans"][0]["target_orders"] == 0
        b = post("/analyze", **dict(proposal,expected_orders=4,delivery_capacity=3,average_order_value=1.15))
        assert b["analysis"]["risk_level"] == "MEDIUM"
        assert b["analysis"]["gross_order_value_at_risk_paise"] == 115
        assert len(b["rescue_plans"]) == 2
        origin = "http://localhost:5173"
        check = c.options("/analyze",headers={"Origin":origin,"Access-Control-Request-Method":"POST"})
        assert check.headers["access-control-allow-origin"] == origin
    with TestClient(app) as c:
        assert len(c.get("/decisions").json()["decisions"]) == 5
        with database.connection() as conn:
            assert conn.execute("SELECT COUNT(*) FROM outcomes").fetchone()[0] == 1
print("PASS - RETRACE backend checks")

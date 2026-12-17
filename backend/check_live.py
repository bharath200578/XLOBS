"""Read-only provider smoke test. Run after seed_data.py. Uses API quota."""

import csv
import re
import sys
from pathlib import Path
from decision_service import insights, configured
from risk_engine import analyze_capacity
from rescue_engine import generate_rescue_plans
from schemas import DecisionCreate

if __name__ == "__main__":
    for provider in ("GROQ", "HINDSIGHT"):
        if not configured(provider):
            sys.exit(f"Check {provider}_API_KEY and RETRACE_OFFLINE")
    with (
        Path(__file__).resolve().parents[1] / "data" / "unseen_test_scenarios.csv"
    ).open(encoding="utf-8-sig") as src:
        tests = list(csv.DictReader(src))
    if "--all" not in sys.argv:
        tests = tests[:1]
    hits = 0
    failures = 0
    for row in tests:
        params = {
            k: int(row[k])
            for k in (
                "expected_orders",
                "kitchen_capacity",
                "delivery_capacity",
                "inventory_capacity",
            )
        }
        params["average_order_value"] = 280
        for enabled in (False, True):
            data = DecisionCreate(
                title=row["event"],
                description=row["proposed_decision"],
                use_memory=enabled,
                **params,
            )
            result = insights(
                data, analyze_capacity(**params), generate_rescue_plans(**params)
            )
            refs = set(re.findall(r"INC-\d+", " ".join(result["historical_context"])))
            if enabled and refs.intersection(row["reference_incidents"].split("|")):
                hits += 1
            ok = result["ai_status"] == "available" and (
                result["memory_used"] if enabled else result["memory_status"] == "off"
            )
            failures += int(not ok)
            print(
                row["scenario_id"],
                "recall",
                enabled,
                result["memory_status"],
                "Groq",
                result["ai_status"],
                sorted(refs),
            )
            if result["ai_insights"]:
                print(result["ai_insights"]["summary"])
    print("ON cases with a matching literal incident ID:", hits, "/", len(tests))
    print(
        "IDs may be absent from paraphrased memories. This measures reference overlap only."
    )
    if failures:
        sys.exit(
            "Incomplete provider checks. Check keys, quota, bank ID and indexed memories."
        )
    print("PASS - live provider checks")

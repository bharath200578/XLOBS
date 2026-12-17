
import csv
from pathlib import Path

from risk_engine import analyze_capacity

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "unseen_test_scenarios.csv"

# Map expected business risks to their main bottleneck.
EXPECTED_BOTTLENECKS = {
    "Kitchen overload": "kitchen",
    "Delivery overload": "delivery",
    "Inventory shortage": "inventory",
    "Low risk": None,
    "Kitchen overload and cancellations": "kitchen"
}


def evaluate_scenarios():
    results = []
    matched = 0
    supported = 0
    unsupported = 0

    with open(DATA_FILE, "r", newline="", encoding="utf-8") as file:
        scenarios = csv.DictReader(file)

        for scenario in scenarios:
            expected = scenario["expected_risk"]

            result = analyze_capacity(
                expected_orders=int(scenario["expected_orders"]),
                kitchen_capacity=int(scenario["kitchen_capacity"]),
                delivery_capacity=int(scenario["delivery_capacity"]),
                inventory_capacity=int(scenario["inventory_capacity"]),
                average_order_value=100
            )

            if expected not in EXPECTED_BOTTLENECKS:
                status = "UNSUPPORTED"
                unsupported += 1
            else:
                expected_bottleneck = EXPECTED_BOTTLENECKS[expected]
                primary = result["primary_bottlenecks"]

                if expected_bottleneck is None:
                    is_match = len(primary) == 0
                else:
                    is_match = expected_bottleneck in primary

                status = "MATCH" if is_match else "MISMATCH"
                supported += 1

                if is_match:
                    matched += 1

            results.append({
                "scenario_id": scenario["scenario_id"],
                "expected_risk": expected,
                "predicted_risk_level": result["risk_level"],
                "primary_bottlenecks": result["primary_bottlenecks"],
                "orders_at_risk": result["orders_at_risk"],
                "status": status
            })

    return results, matched, supported, unsupported


if __name__ == "__main__":
    results, matched, supported, unsupported = evaluate_scenarios()

    print("\n===== UNSEEN SCENARIO EVALUATION =====")

    for item in results:
        print(item)

    print("\n===== EVALUATION SUMMARY =====")
    print(f"Total scenarios: {len(results)}")
    print(f"Supported scenarios: {supported}")
    print(f"Matched scenarios: {matched}")
    print(f"Unsupported scenarios: {unsupported}")

    if supported:
        match_rate = (matched / supported) * 100
        print(f"Bottleneck matching rate: {match_rate:.2f}%")

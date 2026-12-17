from decimal import Decimal


def analyze_capacity(expected_orders, kitchen_capacity, delivery_capacity,
                     inventory_capacity, average_order_value):
    # All figures must describe the same time window and order type.
    capacities = dict(kitchen=kitchen_capacity, delivery=delivery_capacity,
                      inventory=inventory_capacity)
    limit = min(capacities.values())
    served = min(expected_orders, limit)
    gap = expected_orders - served
    shortages = {key: max(0, expected_orders - n) for key, n in capacities.items()}
    # Prototype policy, not a probability of failure.
    risk = "LOW" if gap == 0 else "HIGH" if 4 * gap > expected_orders else "MEDIUM"
    paise = int(Decimal(str(average_order_value)) * 100) * gap
    return {
        "risk_level": risk,
        "expected_orders": expected_orders,
        "maximum_capacity": limit,
        "fulfillable_orders": served,
        "orders_at_risk": gap,
        "capacity_coverage_percent": round(100 * served / expected_orders, 2),
        "gross_order_value_at_risk": paise / 100,
        "gross_order_value_at_risk_paise": paise,
        "shortages": shortages,
        "bottlenecks": [k for k, n in shortages.items() if n],
        "primary_bottlenecks": [k for k, n in capacities.items() if gap and n == limit]
    }

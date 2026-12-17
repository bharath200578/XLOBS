def generate_rescue_plans(expected_orders, kitchen_capacity, delivery_capacity,
                          inventory_capacity, average_order_value):
    capacities = dict(kitchen=kitchen_capacity, delivery=delivery_capacity,
                      inventory=inventory_capacity)
    limit = min(capacities.values())
    if limit >= expected_orders:
        return []

    targets = [
        ("LIMIT_DEMAND", "Safe Order Limit" if limit else "Pause Orders", limit),
        ("BALANCED", "Balanced Expansion", (limit + expected_orders) // 2),
        ("EXPAND_CAPACITY", "Full Capacity Expansion", expected_orders)
    ]
    plans = []
    seen = set()
    for kind, name, target in targets:
        if target in seen:
            continue
        seen.add(target)
        changes = {k: max(0, target - n) for k, n in capacities.items()}
        new_limit = min(n + changes[k] for k, n in capacities.items())
        plans.append({
            "type": kind, "name": name, "target_orders": target,
            "description": f"Accept up to {target} orders after the listed changes.",
            "required_changes": changes,
            "orders_excluded": expected_orders - target,
            "orders_at_risk_after_change": max(0, target - new_limit)
        })
    return plans

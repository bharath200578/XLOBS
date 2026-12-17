export async function api<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(
    (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      Array.isArray(data.detail)
        ? data.detail
            .map(
              (d: { loc: string[]; msg: string }) =>
                d.loc.slice(1).join(".") + " " + d.msg,
            )
            .join(", ")
        : data.detail || "Request failed",
    );
  return data;
}
export type MemoryRow = {
  id: number;
  title: string;
  category: string;
  description: string;
  created_at: string;
};
export type Outcome = {
  id: number;
  decision_id: number;
  lesson: string;
  outcome: string;
};
export type Risk = {
  expected_orders: number;
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  orders_at_risk: number;
  maximum_capacity: number;
  gross_order_value_at_risk: number;
  primary_bottlenecks: string[];
};
export type Insight = {
  memory_status: string;
  ai_status: string;
  historical_context: string[];
  ai_insights: null | {
    summary: string;
    recommended_plan: string | null;
    recommendations: string[];
  };
};
export type Row = Risk &
  Partial<Insight> & {
    id: number;
    title: string;
    description: string;
    parent_id: number | null;
    created_at: string;
  };
export type Result = Insight & {
  memory_requested: boolean;
  decision_id: number;
  analysis?: Risk;
  updated?: Risk;
  previous?: Risk;
  rescue_plans: {
    name: string;
    type: string;
    target_orders: number;
    orders_excluded: number;
    required_changes: Record<string, number>;
  }[];
};
export type Run = (task: () => Promise<string>) => Promise<void>;
export type Save = { hindsight_status: string };

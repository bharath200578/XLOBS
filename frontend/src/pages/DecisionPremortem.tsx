import { useState } from "react";
import { api, type Run, type Row, type Result, type Insight } from "../api";
const defaults = {
  expected_orders: 1200,
  kitchen_capacity: 800,
  delivery_capacity: 700,
  inventory_capacity: 1000,
  average_order_value: 280,
};
function Advice({ info }: { info: Partial<Insight> }) {
  const report = info.ai_insights;
  return (
    <>
      <p>
        Hindsight · {info.memory_status ?? "unknown"} &nbsp; / &nbsp; Groq ·{" "}
        {info.ai_status ?? "unknown"}
      </p>
      {report ? (
        <>
          <h3>AI recommendation {report.recommended_plan}</h3>
          <p>{report.summary}</p>
          <ul>
            {report.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>No AI advice available. Review the calculated figures.</p>
      )}
      {info.historical_context?.map((text, i) => (
        <details key={i}>
          <summary>Retrieved evidence {i + 1}</summary>
          {text}
        </details>
      ))}
    </>
  );
}
export default function DecisionPremortem({
  enabled,
  toggle,
  run,
  rows,
}: {
  enabled: boolean;
  toggle: (b: boolean) => void;
  run: Run;
  rows: Row[];
}) {
  const [result, show] = useState<Result>();
  const [revision, revise] = useState(false);
  const a = result?.updated ?? result?.analysis;
  return (
    <>
      <h2>Decision pre-mortem</h2>
      <p>
        Use one campaign period for all figures. Figures below are editable
        examples. Recall controls retrieval for the next analysis.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const numbers = Object.fromEntries(
            Object.keys(defaults).map((k) => [k, Number(data.get(k))]),
          );
          if (revision) delete numbers.average_order_value;
          const payload =
            revision && result
              ? { ...numbers, decision_id: result.decision_id }
              : {
                  ...numbers,
                  title: data.get("title"),
                  description: data.get("description"),
                  use_memory: enabled,
                };
          run(async () => {
            const r = await api<Result>(
              revision ? "/reconsider" : "/analyze",
              payload,
            );
            show(r);
            revise(false);
            return "Saved decision #" + r.decision_id;
          });
        }}
      >
        <label>
          Campaign
          <input
            name="title"
            required
            minLength={3}
            maxLength={150}
            readOnly={revision}
            defaultValue="Influencer campaign"
          />
        </label>
        <label>
          Proposal
          <textarea
            name="description"
            required
            minLength={10}
            readOnly={revision}
            defaultValue="A Hyderabad food blogger will promote biryani tomorrow evening."
          />
        </label>
        <div className="fields">
          {Object.entries(defaults).map(([k, v]) => (
            <label key={k}>
              {k.replaceAll("_", " ")}
              {k === "average_order_value" ? " (₹)" : ""}
              <input
                type="number"
                required
                name={k}
                defaultValue={v}
                readOnly={revision && k === "average_order_value"}
                min={
                  k === "average_order_value"
                    ? 0.01
                    : k === "expected_orders"
                      ? 1
                      : 0
                }
                step={k === "average_order_value" ? 0.01 : 1}
              />
            </label>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={enabled}
            disabled={revision}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Use Hindsight recall
        </label>
        <button className="primary-button">
          {revision ? "Recalculate revised plan" : "Analyze decision"}
        </button>
        {revision && (
          <button type="button" onClick={() => revise(false)}>
            Cancel revision
          </button>
        )}
      </form>
      {result && a && (
        <article>
          <h3>
            Decision #{result.decision_id} · {a.risk_level} capacity risk
          </h3>
          {result.previous && (
            <p>
              Orders at risk changed from {result.previous.orders_at_risk} to{" "}
              {a.orders_at_risk}.
            </p>
          )}
          <div className="figures">
            <div>
              Capacity<b>{a.maximum_capacity}</b>
            </div>
            <div>
              Orders at risk<b>{a.orders_at_risk}</b>
            </div>
            <div>
              Gross value at risk
              <b>₹{a.gross_order_value_at_risk.toLocaleString("en-IN")}</b>
            </div>
          </div>
          <p>
            Limiting resources · {a.primary_bottlenecks.join(", ") || "None"}
          </p>
          <Advice info={result} />
          {result.rescue_plans.map((p) => (
            <article key={p.type}>
              <strong>
                {p.name} · {p.target_orders} accepted
              </strong>
              <p>{p.orders_excluded} excluded · Required increases</p>
              {Object.entries(p.required_changes)
                .map(([k, n]) => k + " +" + n)
                .join(" · ")}
            </article>
          ))}
          <button
            type="button"
            onClick={() => {
              const row = rows.find((d) => d.id === result.decision_id);
              if (!row) return;
              const form =
                document.querySelector<HTMLFormElement>(".live form")!;
              for (const k of [
                "title",
                "description",
                ...Object.keys(defaults),
              ]) {
                const input = form.elements.namedItem(k) as HTMLInputElement;
                input.value = String(row[k as keyof Row]);
              }
              toggle(result.memory_requested);
              revise(true);
              form.scrollIntoView();
            }}
          >
            Reconsider saved figures
          </button>
        </article>
      )}
      <h3>Decision history</h3>
      {rows.map((r) => (
        <details key={r.id}>
          <summary>
            #{r.id} · {r.title} · {r.risk_level} · {r.orders_at_risk} at risk
          </summary>
          <p>{r.description}</p>
          <Advice info={r} />
        </details>
      ))}
    </>
  );
}

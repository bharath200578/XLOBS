import { api, type Row, type Outcome, type Run, type Save } from "../api";
export default function OutcomeLearning({
  rows,
  outcomes,
  run,
}: {
  rows: Row[];
  outcomes: Outcome[];
  run: Run;
}) {
  return (
    <>
      <h2>Outcome & learning</h2>
      <p>
        Confirm what happened. Saving submits this lesson to Hindsight even when
        recall is off.
      </p>
      {!rows.length ? (
        <p>Analyze a decision first.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            const num = (k: string) => Number(data.get(k));
            run(async () => {
              const r = await api<Save>("/outcome", {
                ...Object.fromEntries(data),
                decision_id: num("decision_id"),
                actual_orders: num("actual_orders"),
                completed_orders: num("completed_orders"),
                cancelled_orders: num("cancelled_orders"),
              });
              form.reset();
              return "Outcome saved locally • Hindsight " + r.hindsight_status;
            });
          }}
        >
          <label>
            Decision
            <select name="decision_id">
              {rows.map((d) => (
                <option key={d.id} value={d.id}>
                  #{d.id} · {d.title} · {d.expected_orders} orders
                </option>
              ))}
            </select>
          </label>
          <div className="fields">
            {[
              "actual_orders",
              "completed_orders",
              "cancelled_orders",
              "financial_impact",
            ].map((k) => (
              <label key={k}>
                {k.replaceAll("_", " ")}
                {k === "financial_impact" ? " (₹, negative for loss)" : ""}
                <input
                  name={k}
                  required
                  type="number"
                  step={k === "financial_impact" ? 0.01 : 1}
                  min={k === "financial_impact" ? undefined : 0}
                  defaultValue="0"
                />
              </label>
            ))}
          </div>
          <label>
            Actual outcome
            <textarea name="outcome" required minLength={3} />
          </label>
          <label>
            Confirmed lesson
            <textarea name="lesson" required minLength={3} />
          </label>
          <button className="primary-button">Confirm and save</button>
        </form>
      )}
      {outcomes.map((o) => (
        <article key={o.id}>
          <strong>Decision #{o.decision_id}</strong>
          <p>{o.outcome}</p>
          {o.lesson}
        </article>
      ))}
    </>
  );
}

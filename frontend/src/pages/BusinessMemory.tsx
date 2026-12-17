import { api, type Run, type MemoryRow, type Save } from "../api";
export default function BusinessMemory({
  rows,
  run,
}: {
  rows: MemoryRow[];
  run: Run;
}) {
  return (
    <>
      <h2>Business memory</h2>
      <p>
        Save confirmed experiences to SQLite and Hindsight. Only submit
        information you can share with the configured providers.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const payload = Object.fromEntries(new FormData(form));
          run(async () => {
            const r = await api<Save>("/memory", payload);
            form.reset();
            return "Saved locally • Hindsight " + r.hindsight_status;
          });
        }}
      >
        <label>
          Incident title
          <input name="title" required minLength={3} maxLength={150} />
        </label>
        <label>
          Category
          <input
            name="category"
            defaultValue="promotion"
            required
            maxLength={50}
          />
        </label>
        <label>
          What happened and what did you learn?
          <textarea name="description" required minLength={10} />
        </label>
        <button className="primary-button">Save experience</button>
      </form>
      <h3>Saved experiences · {rows.length}</h3>
      {rows.map((m) => (
        <article key={m.id}>
          <strong>{m.title}</strong> · {m.created_at} UTC
          <p>{m.description}</p>
          <button
            onClick={() =>
              run(
                async () =>
                  "Hindsight " +
                  (await api<Save>("/memory/" + m.id + "/sync", {}))
                    .hindsight_status,
              )
            }
          >
            Sync to Hindsight
          </button>
        </article>
      ))}
    </>
  );
}

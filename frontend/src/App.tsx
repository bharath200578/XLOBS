import { useEffect, useState } from "react";
import Sidebar, { type Tab } from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Overview from "./pages/Overview";
import DecisionPremortem from "./pages/DecisionPremortem";
import BusinessMemory from "./pages/BusinessMemory";
import OutcomeLearning from "./pages/OutcomeLearning";
import { api, type MemoryRow, type Outcome, type Row, type Run } from "./api";
import type { DecisionActivity } from "./types";
import "./App.css";
import "./live.css";

async function load() {
  const [m, d, o] = await Promise.all([
    api<{ memories: MemoryRow[] }>("/memory"),
    api<{ decisions: Row[] }>("/decisions"),
    api<{ outcomes: Outcome[] }>("/outcomes"),
  ]);
  return { memories: m.memories, rows: d.decisions, outcomes: o.outcomes };
}
export default function App() {
  const [tab, select] = useState<Tab>("overview");
  const [open, menu] = useState(false);
  const [enabled, toggle] = useState(true);
  const [data, set] = useState<Awaited<ReturnType<typeof load>>>({
    memories: [],
    rows: [],
    outcomes: [],
  });
  const [busy, wait] = useState(true);
  const [notice, say] = useState("");
  useEffect(() => {
    let current = true;
    load()
      .then((x) => {
        if (current) set(x);
      })
      .catch(() => {
        if (current)
          say("Cannot load records. Check FastAPI on port 8000 and refresh.");
      })
      .finally(() => {
        if (current) wait(false);
      });
    return () => {
      current = false;
    };
  }, []);
  const run: Run = async (task) => {
    wait(true);
    say("");
    try {
      const message = await task();
      try {
        set(await load());
        say(message);
      } catch {
        say(message + " • Refresh to reload history.");
      }
    } catch (e) {
      say(e instanceof Error ? e.message : "Check API connection");
    } finally {
      wait(false);
    }
  };
  function change(t: Tab) {
    select(t);
    menu(false);
    say("");
  }
  const decisions: DecisionActivity[] = data.rows.map((d) => ({
    id: String(d.id),
    decision: d.title,
    date: d.created_at,
    action: d.parent_id ? "Reassessed" : "Analyzed",
    risk: ({ LOW: "Low", MEDIUM: "Medium", HIGH: "High" } as const)[
      d.risk_level
    ],
  }));
  return (
    <div className="app-shell">
      <Sidebar
        activeTab={tab}
        memoryEnabled={enabled}
        mobileMenuOpen={open}
        onChangeTab={change}
        onClose={() => menu(false)}
      />
      <main className="main-area">
        <Topbar activeTab={tab} onOpenMenu={() => menu(true)} />
        <div className="page-content">
          {(busy || notice) && (
            <p role="status" className="notice">
              {busy ? "Working…" : notice}
            </p>
          )}
          {tab === "overview" && (
            <Overview
              decisions={decisions}
              memoryEnabled={enabled}
              onChangeTab={change}
              currentRisk={decisions[0]?.risk ?? null}
              outcomesCount={data.outcomes.length}
              memories={data.memories.map((m) => ({
                ...m,
                id: String(m.id),
                lesson: m.description.slice(0, 105),
                date: m.created_at,
              }))}
            />
          )}
          <fieldset className="live" disabled={busy}>
            {tab === "memory" && (
              <BusinessMemory rows={data.memories} run={run} />
            )}
            {tab === "premortem" && (
              <DecisionPremortem
                enabled={enabled}
                toggle={toggle}
                run={run}
                rows={data.rows}
              />
            )}
            {tab === "outcome" && (
              <OutcomeLearning
                rows={data.rows}
                outcomes={data.outcomes}
                run={run}
              />
            )}
          </fieldset>
          <footer className="footer">
            RETRACE AI · DeccanBites · Decision intelligence
          </footer>
        </div>
      </main>
    </div>
  );
}

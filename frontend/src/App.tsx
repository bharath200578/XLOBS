import { lazy, Suspense, useState } from "react";
import Sidebar, { type Tab } from "./components/Sidebar";
import Topbar from "./components/Topbar";
import BusinessMemory from "./pages/BusinessMemory";
import OutcomeLearning from "./pages/OutcomeLearning";
import Overview from "./pages/Overview";
import type {
  BusinessOutcome,
  DecisionActivity,
  Memory,
} from "./types";
import "./App.css";

const DecisionPremortem = lazy(() => import("./pages/DecisionPremortem"));

const initialMemories: Memory[] = [
  {
    id: "seed-weekend-rush",
    title: "Unexpected weekend rush",
    category: "Staffing",
    date: "12 Dec 2026",
    lesson: "Increase weekend staff capacity during promotional campaigns.",
  },
  {
    id: "seed-ingredient-shortage",
    title: "Ingredient shortage",
    category: "Inventory",
    date: "08 Dec 2026",
    lesson: "Maintain a 15% ingredient safety buffer for high-demand items.",
  },
  {
    id: "seed-delivery-delays",
    title: "Delivery delays",
    category: "Operations",
    date: "02 Dec 2026",
    lesson: "Set a delivery capacity limit during peak hours.",
  },
];

function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [decision, setDecision] = useState("");
  const [analyzed, setAnalyzed] = useState(false);
  const [kitchenCapacity, setKitchenCapacity] = useState(90);
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [decisions, setDecisions] = useState<DecisionActivity[]>([]);
  const [outcomes, setOutcomes] = useState<BusinessOutcome[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentRisk: DecisionActivity["risk"] =
    kitchenCapacity < 70
      ? "High"
      : kitchenCapacity < 100
        ? "Medium"
        : "Low";

  const changeTab = (tab: Tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const saveMemory = (
    draft: Pick<Memory, "title" | "category" | "lesson">,
    id?: string,
  ) => {
    if (id) {
      setMemories((previous) =>
        previous.map((memory) =>
          memory.id === id ? { ...memory, ...draft } : memory,
        ),
      );
      return;
    }

    setMemories((previous) => [
      {
        ...draft,
        id: `memory-${crypto.randomUUID()}`,
        date: formatDate(),
      },
      ...previous,
    ]);
  };

  const analyzeDecision = (action: DecisionActivity["action"]) => {
    setAnalyzed(true);
    setDecisions((previous) => [
      {
        id: `decision-${crypto.randomUUID()}`,
        decision: decision.trim(),
        date: formatDate(),
        risk: currentRisk,
        action,
      },
      ...previous,
    ]);
  };

  const saveOutcome = (
    outcome: Pick<BusinessOutcome, "decision" | "result" | "lesson">,
  ) => {
    setOutcomes((previous) => [
      {
        ...outcome,
        id: `outcome-${crypto.randomUUID()}`,
        date: formatDate(),
      },
      ...previous,
    ]);
  };

  const latestDecision = decisions[0]?.decision ?? "";

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        memoryEnabled={memoryEnabled}
        mobileMenuOpen={mobileMenuOpen}
        onChangeTab={changeTab}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="main-area">
        <Topbar
          activeTab={activeTab}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <div className="page-content">
          {activeTab === "overview" && (
            <Overview
              memories={memories}
              decisions={decisions}
              outcomesCount={outcomes.length}
              memoryEnabled={memoryEnabled}
              currentRisk={decisions[0]?.risk ?? null}
              onChangeTab={changeTab}
            />
          )}

          {activeTab === "memory" && (
            <BusinessMemory
              memories={memories}
              memoryEnabled={memoryEnabled}
              onToggleMemory={() => setMemoryEnabled((enabled) => !enabled)}
              onSaveMemory={saveMemory}
              onDeleteMemory={(id) =>
                setMemories((previous) =>
                  previous.filter((memory) => memory.id !== id),
                )
              }
            />
          )}

          {activeTab === "premortem" && (
            <Suspense
              fallback={
                <div className="page-loading" role="status">
                  Loading decision analysis...
                </div>
              }
            >
              <DecisionPremortem
                decision={decision}
                analyzed={analyzed}
                memoryEnabled={memoryEnabled}
                kitchenCapacity={kitchenCapacity}
                currentRisk={currentRisk}
                memories={memories}
                onDecisionChange={(value) => {
                  setDecision(value);
                  setAnalyzed(false);
                }}
                onMemoryToggle={() => setMemoryEnabled((enabled) => !enabled)}
                onCapacityChange={setKitchenCapacity}
                onAnalyze={analyzeDecision}
              />
            </Suspense>
          )}

          {activeTab === "outcome" && (
            <OutcomeLearning
              decisions={decisions}
              outcomes={outcomes}
              currentDecision={latestDecision}
              onSaveOutcome={saveOutcome}
            />
          )}

          <footer className="footer">
            <span>RETRACE AI · Business Decision Intelligence</span>
            <span>Remember · Predict · Reconsider · Learn</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;

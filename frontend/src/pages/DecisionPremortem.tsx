import { useState, type FormEvent } from "react";
import {
  Activity,
  AlertTriangle,
  Brain,
  ClipboardList,
  Lightbulb,
  Sparkles,
  Target,
  Utensils,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DemoBadge from "../components/DemoBadge";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";
import type { DecisionActivity, Memory } from "../types";

type RiskLevel = DecisionActivity["risk"];
type AnalysisAction = DecisionActivity["action"];

type DecisionPremortemProps = {
  decision: string;
  analyzed: boolean;
  memoryEnabled: boolean;
  kitchenCapacity: number;
  currentRisk: RiskLevel;
  memories: Memory[];
  onDecisionChange: (decision: string) => void;
  onMemoryToggle: () => void;
  onCapacityChange: (capacity: number) => void;
  onAnalyze: (action: AnalysisAction) => void;
};

const capacityData = [
  { name: "Kitchen", required: 120, available: 90 },
  { name: "Ingredients", required: 120, available: 110 },
  { name: "Delivery", required: 120, available: 75 },
];

const riskText: Record<RiskLevel, string> = {
  High: "Potential capacity shortfall",
  Medium: "Some operational constraints",
  Low: "Capacity appears sufficient",
};

function DecisionPremortem({
  decision,
  analyzed,
  memoryEnabled,
  kitchenCapacity,
  currentRisk,
  memories,
  onDecisionChange,
  onMemoryToggle,
  onCapacityChange,
  onAnalyze,
}: DecisionPremortemProps) {
  const [error, setError] = useState("");

  const submitAnalysis = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!decision.trim()) {
      setError("Describe a business decision before analyzing it.");
      return;
    }

    setError("");
    onAnalyze("Analyzed");
  };

  const reassess = () => {
    if (!decision.trim()) {
      setError("Describe a business decision before reassessing it.");
      return;
    }
    setError("");
    onAnalyze("Reassessed");
  };

  const chartData = capacityData.map((item) =>
    item.name === "Kitchen"
      ? { ...item, available: kitchenCapacity }
      : item,
  );

  return (
    <section>
      <PageHeader
        eyebrow="PREDICT & RECONSIDER"
        title="Decision Pre-Mortem"
        description="Imagine your decision has failed. Discover potential risks before they happen."
        icon={Target}
      >
        <div className="memory-toggle-wrap">
          <span>Use business memory</span>
          <button
            className={`toggle ${memoryEnabled ? "toggle-on" : ""}`}
            type="button"
            onClick={onMemoryToggle}
            aria-label="Use business memory in decision analysis"
            aria-pressed={memoryEnabled}
          >
            <span />
          </button>
          <strong>{memoryEnabled ? "ON" : "OFF"}</strong>
        </div>
      </PageHeader>

      <form className="panel decision-panel" onSubmit={submitAnalysis} noValidate>
        <div className="panel-heading">
          <div>
            <h3>What decision are you planning?</h3>
            <p>Describe your business decision in simple words.</p>
          </div>
          <div className="ai-chip">
            <Sparkles size={14} /> DEMO ANALYSIS
          </div>
        </div>

        <label className="visually-hidden" htmlFor="decision-description">
          Business decision
        </label>
        <textarea
          id="decision-description"
          className="decision-input"
          value={decision}
          onChange={(event) => {
            onDecisionChange(event.target.value);
            setError("");
          }}
          placeholder="Example: I want to launch a 30% discount campaign this weekend and expect 120 orders per day..."
          rows={4}
          required
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "decision-error" : "decision-help"}
        />
        {error && (
          <p className="form-error" id="decision-error" role="alert">
            {error}
          </p>
        )}

        <div className="decision-footer">
          <span id="decision-help">
            Be specific about your plan, expected demand, and available resources.
          </span>
          <button className="primary-button" type="submit">
            <Sparkles size={16} /> Analyze decision
          </button>
        </div>
      </form>

      {analyzed ? (
        <>
          <div className="analysis-banner">
            <div className="banner-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <strong>Illustrative risk assessment</strong>
              <p>
                {riskText[currentRisk]}. This demo uses capacity assumptions,
                not a live AI or backend assessment.
              </p>
            </div>
            <span className={`risk-pill ${currentRisk.toLowerCase()}`}>
              {currentRisk} risk
            </span>
          </div>

          <div className="section-heading">
            <div>
              <h3>Operational risk indicators</h3>
              <p>Illustrative capacity assumptions for your scenario.</p>
            </div>
            <DemoBadge />
          </div>

          <div className="risk-grid">
            <div className="risk-card">
              <div className="risk-card-top">
                <span>Kitchen capacity</span>
                <Utensils size={18} />
              </div>
              <strong>{kitchenCapacity}%</strong>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill orange-fill"
                  style={{ width: `${Math.min(kitchenCapacity, 100)}%` }}
                />
              </div>
              <small>Adjustable demo capacity</small>
            </div>

            <div className="risk-card">
              <div className="risk-card-top">
                <span>Ingredient readiness</span>
                <ClipboardList size={18} />
              </div>
              <strong>92%</strong>
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill green-fill" style={{ width: "92%" }} />
              </div>
              <small>Illustrative estimate</small>
            </div>

            <div className="risk-card">
              <div className="risk-card-top">
                <span>Delivery readiness</span>
                <Activity size={18} />
              </div>
              <strong>75%</strong>
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill blue-fill" style={{ width: "75%" }} />
              </div>
              <small>Illustrative estimate</small>
            </div>
          </div>

          <div className="analysis-grid">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Demand vs available capacity</h3>
                  <p>Compare required and available resources.</p>
                </div>
              </div>
              <div className="chart-legend" aria-label="Chart legend">
                <span><i className="legend-required" /> Required</span>
                <span><i className="legend-available" /> Available</span>
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={245}>
                  <BarChart data={chartData} barGap={7}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#edf0f5"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#7d8798", fontSize: 12 }}
                    />
                    <YAxis
                      domain={[0, 140]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#7d8798", fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="required"
                      name="Required"
                      fill="#cbd5e1"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="available"
                      name="Available"
                      fill="#6558d3"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="capacity-control">
                <div>
                  <label htmlFor="kitchen-capacity">Reconsider kitchen capacity</label>
                  <span>{kitchenCapacity}% available</span>
                </div>
                <input
                  id="kitchen-capacity"
                  type="range"
                  min="40"
                  max="120"
                  value={kitchenCapacity}
                  onChange={(event) => onCapacityChange(Number(event.target.value))}
                  aria-valuetext={`${kitchenCapacity}% available`}
                />
                <small>
                  Adjust capacity, then reassess to record the revised estimate.
                </small>
                <button className="secondary-button reassess-button" type="button" onClick={reassess}>
                  Reassess decision
                </button>
              </div>
            </div>

            <div className="panel evidence-panel">
              <div className="panel-heading">
                <div>
                  <h3>Historical evidence</h3>
                  <p>Relevant lessons from business memory.</p>
                </div>
                <Brain size={19} />
              </div>
              {!memoryEnabled ? (
                <p className="empty-note">
                  Business memory is turned off. Past lessons are not included
                  in this view.
                </p>
              ) : memories.length === 0 ? (
                <EmptyState
                  icon={Brain}
                  title="No historical evidence yet"
                  description="Add business memories to see relevant lessons here."
                />
              ) : (
                memories.slice(0, 3).map((memory) => (
                  <div className="evidence-item" key={memory.id}>
                    <span className="evidence-dot" />
                    <div>
                      <strong>{memory.title}</strong>
                      <p>{memory.lesson}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel rescue-panel">
            <div className="panel-heading">
              <div>
                <h3><Lightbulb size={19} /> Failure scenarios &amp; rescue plans</h3>
                <p>Possible failure points and practical ways to reduce exposure.</p>
              </div>
              <span className="suggestion-label">DEMO SUGGESTIONS</span>
            </div>
            <div className="rescue-grid">
              <article className="rescue-card">
                <span className="rescue-number">01 · KITCHEN</span>
                <h4>Orders exceed kitchen throughput</h4>
                <p>Introduce a daily order cap to avoid overwhelming kitchen operations.</p>
                <span className="rescue-tag">Capacity control</span>
              </article>
              <article className="rescue-card">
                <span className="rescue-number">02 · INVENTORY</span>
                <h4>Popular items run out early</h4>
                <p>Check ingredient availability and maintain a safety buffer before the campaign.</p>
                <span className="rescue-tag">Inventory planning</span>
              </article>
              <article className="rescue-card">
                <span className="rescue-number">03 · DELIVERY</span>
                <h4>Delivery demand causes delays</h4>
                <p>Offer scheduled delivery windows to distribute demand across the day.</p>
                <span className="rescue-tag">Delivery planning</span>
              </article>
            </div>
            <p className="demo-disclaimer">
              Demo scenarios only; actual analysis requires the project’s backend service.
            </p>
          </div>
        </>
      ) : (
        <EmptyState
          icon={Target}
          title="Your decision analysis will appear here"
          description="Enter a business decision above and select Analyze decision to explore a clearly labeled sample assessment."
        />
      )}
    </section>
  );
}

export default DecisionPremortem;

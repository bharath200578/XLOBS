
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Brain,
  ChevronRight,
  ClipboardList,
  Lightbulb,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
} from "lucide-react";
import type { Tab } from "../components/Sidebar";
import EmptyState from "../components/EmptyState";
import DemoBadge from "../components/DemoBadge";
import type { DecisionActivity, Memory } from "../types";

type OverviewProps = {
  memories: Memory[];
  decisions: DecisionActivity[];
  outcomesCount: number;
  memoryEnabled: boolean;
  currentRisk: DecisionActivity["risk"] | null;
  onChangeTab: (tab: Tab) => void;
};

function Overview({
  memories,
  decisions,
  outcomesCount,
  memoryEnabled,
  currentRisk,
  onChangeTab,
}: OverviewProps) {
  return (
    <section>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> YOUR BUSINESS INTELLIGENCE
          </div>

          <h2>
            Good evening, <span>Restaurant Owner.</span>
          </h2>

          <p className="page-description">
            Remember past experiences. Predict potential risks.
            Make better decisions.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onChangeTab("premortem")}
        >
          <Plus size={17} /> Analyze a decision
        </button>
      </div>

      <div className="workflow-strip">
        <div>
          <span className="workflow-number">01</span>
          <Brain size={19} />
          <strong>Remember</strong>
          <small>Store past experiences</small>
        </div>

        <ChevronRight className="workflow-arrow" size={17} />

        <div>
          <span className="workflow-number">02</span>
          <Target size={19} />
          <strong>Predict</strong>
          <small>Identify possible failures</small>
        </div>

        <ChevronRight className="workflow-arrow" size={17} />

        <div>
          <span className="workflow-number">03</span>
          <Activity size={19} />
          <strong>Reconsider</strong>
          <small>Explore safer decisions</small>
        </div>

        <ChevronRight className="workflow-arrow" size={17} />

        <div>
          <span className="workflow-number">04</span>
          <Lightbulb size={19} />
          <strong>Learn</strong>
          <small>Improve future decisions</small>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h3>Business at a glance</h3>
          <p>
            An overview of your decision intelligence workspace.
          </p>
        </div>
        <DemoBadge />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Stored memories</span>
            <div className="stat-icon purple">
              <Brain size={19} />
            </div>
          </div>

          <strong className="stat-value">{memories.length}</strong>

          <p>
            <span className="positive">
              <ArrowUpRight size={14} /> Active
            </span>
            business experiences
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Decisions analyzed</span>
            <div className="stat-icon blue">
              <Target size={19} />
            </div>
          </div>

          <strong className="stat-value">
            {decisions.filter((item) => item.action === "Analyzed").length}
          </strong>

          <p>{decisions.length} analysis and reassessment actions</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Outcomes recorded</span>
            <div className="stat-icon green">
              <Lightbulb size={19} />
            </div>
          </div>

          <strong className="stat-value">{outcomesCount}</strong>
          <p>Lessons captured this session</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Memory status</span>
            <div className="stat-icon green">
              <ShieldCheck size={19} />
            </div>
          </div>

          <strong className="stat-value">
            {memoryEnabled ? "ON" : "OFF"}
          </strong>

          <p>
            {memoryEnabled
              ? "Learning enabled"
              : "Learning paused"}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Current risk level</span>
            <div className="stat-icon orange">
              <Activity size={19} />
            </div>
          </div>

          <strong className="stat-value">{currentRisk ?? "—"}</strong>
          <p>{currentRisk ? "Latest demo risk estimate" : "Analyze a decision to see risk"}</p>
        </div>
      </div>

      <div className="overview-grid">
        <div className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent business memories</h3>
              <p>Lessons from previous experiences</p>
            </div>

            <button
              className="text-button"
              onClick={() => onChangeTab("memory")}
            >
              View all <ChevronRight size={15} />
            </button>
          </div>

          {memories.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No business memories yet"
              description="Add an incident and lesson to start building your business history."
            />
          ) : memories.slice(0, 3).map((memory) => (
            <div
              className="memory-row"
              key={memory.id}
            >
              <div className="memory-bullet">
                <ClipboardList size={17} />
              </div>

              <div className="memory-info">
                <strong>{memory.title}</strong>
                <p>{memory.lesson}</p>
                <small>
                  {memory.category} · {memory.date}
                </small>
              </div>
            </div>
          ))}
        </div>

        <div className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>Start with a decision</h3>
              <p>Think ahead before taking action.</p>
            </div>

            <div className="quick-icon">
              <Sparkles size={20} />
            </div>
          </div>

          <div className="quick-illustration">
            <Utensils size={27} />
            <span>
              <ArrowDownRight size={18} />
            </span>
            <Target size={27} />
          </div>

          <p className="quick-description">
            Planning a new promotion, expanding capacity, or changing
            your menu? Check what could go wrong before you commit.
          </p>

          <button
            className="primary-button full-button"
            onClick={() => onChangeTab("premortem")}
          >
            Start decision analysis <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent decision activity</h3>
            <p>Analysis and reconsideration actions in this demo session.</p>
          </div>
          <button
            className="text-button"
            type="button"
            onClick={() => onChangeTab("premortem")}
          >
            View decisions <ChevronRight size={15} />
          </button>
        </div>
        {decisions.length === 0 ? (
          <p className="empty-note">
            No decision activity yet. Start an analysis to see it here.
          </p>
        ) : (
          <div className="decision-activity-list">
            {decisions.slice(0, 4).map((item) => (
              <div className="decision-activity-row" key={item.id}>
                <span className={`activity-risk ${item.risk.toLowerCase()}`}>
                  {item.risk}
                </span>
                <div>
                  <strong>{item.decision}</strong>
                  <small>{item.action} · {item.date}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Overview;

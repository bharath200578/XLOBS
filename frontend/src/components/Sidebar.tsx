
import {
  Brain,
  LayoutDashboard,
  Lightbulb,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";

export const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "memory", label: "Business Memory", icon: Brain },
  { id: "premortem", label: "Decision Pre-Mortem", icon: Target },
  { id: "outcome", label: "Outcome & Learning", icon: Lightbulb },
] as const;

export type Tab = (typeof navigation)[number]["id"];

type SidebarProps = {
  activeTab: Tab;
  memoryEnabled: boolean;
  mobileMenuOpen: boolean;
  onChangeTab: (tab: Tab) => void;
  onClose: () => void;
};

function Sidebar({
  activeTab,
  memoryEnabled,
  mobileMenuOpen,
  onChangeTab,
  onClose,
}: SidebarProps) {
  return (
    <>
      {mobileMenuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={onClose}
        />
      )}

      <aside
        className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="brand">
          <div className="brand-icon">
            <Brain size={23} />
          </div>

          <div>
            <h1>
              RETRACE<span>AI</span>
            </h1>
            <p>Business decision intelligence</p>
          </div>

          <button
            className="icon-button close-menu"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => onChangeTab(item.id)}
                aria-current={activeTab === item.id ? "page" : undefined}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {activeTab === item.id && (
                  <span className="active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="memory-status">
            <div className="status-icon">
              <ShieldCheck size={19} />
            </div>

            <div>
              <strong>AI Memory</strong>
              <p>
                {memoryEnabled
                  ? "Learning is enabled"
                  : "Learning is paused"}
              </p>
            </div>

            <span
              className={`status-dot ${
                memoryEnabled ? "online" : "offline"
              }`}
            />
          </div>

          <div className="profile">
            <div className="avatar">R</div>
            <div>
              <strong>Restaurant Owner</strong>
              <p>Business workspace</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

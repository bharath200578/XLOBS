
import { ChevronRight, Clock3, Menu } from "lucide-react";
import { navigation, type Tab } from "./Sidebar";

type TopbarProps = {
  activeTab: Tab;
  onOpenMenu: () => void;
};

function Topbar({ activeTab, onOpenMenu }: TopbarProps) {
  const today = new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-button mobile-menu"
          onClick={onOpenMenu}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="breadcrumb">
          Workspace <ChevronRight size={14} />
          <strong>
            {navigation.find((item) => item.id === activeTab)?.label}
          </strong>
        </div>
      </div>

      <div className="topbar-right">
        <div className="today-label">
          <Clock3 size={15} /> <time>{today}</time>
        </div>
        <div className="top-avatar">R</div>
      </div>
    </header>
  );
}

export default Topbar;

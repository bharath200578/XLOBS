import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children?: ReactNode;
};

function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: PageHeaderProps) {
  return (
    <div className="page-title-row">
      <div>
        <div className="eyebrow">
          <Icon size={14} /> {eyebrow}
        </div>
        <h2>{title}</h2>
        <p className="page-description">{description}</p>
      </div>
      {children}
    </div>
  );
}

export default PageHeader;

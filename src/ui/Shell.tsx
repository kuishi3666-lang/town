import { Archive, Settings } from "lucide-react";
import type { ReactNode } from "react";

type ShellProps = {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  onOpenArchive?: () => void;
  onOpenSettings?: () => void;
};

export function Shell({
  left,
  center,
  right,
  onOpenArchive,
  onOpenSettings,
}: ShellProps) {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand-block">
          <strong>叠城番茄钟</strong>
          <span>完成专注，建设你的城市</span>
        </div>
        <nav aria-label="应用导航">
          <button type="button" title="城市档案" onClick={onOpenArchive}>
            <Archive size={18} />
            城市档案
          </button>
          <button type="button" title="设置" onClick={onOpenSettings}>
            <Settings size={18} />
            设置
          </button>
        </nav>
      </header>
      <aside className="left-panel">{left}</aside>
      <section className="city-panel">{center}</section>
      <aside className="right-panel">{right}</aside>
    </div>
  );
}

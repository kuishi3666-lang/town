import { SettingsPanel, type SettingsPanelProps } from "./SettingsPanel";
import { Button } from "../ui/Button";

type SettingsDrawerProps = Omit<SettingsPanelProps, "highlighted"> & {
  open: boolean;
  onClose: () => void;
};

export function SettingsDrawer({
  open,
  onClose,
  ...settingsProps
}: SettingsDrawerProps) {
  if (!open) return null;

  return (
    <div className="settings-drawer-backdrop">
      <aside
        className="settings-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="设置"
      >
        <div className="settings-drawer-heading">
          <div className="panel-heading">
            <span className="panel-kicker">设置</span>
            <h2>设置</h2>
          </div>
          <Button type="button" variant="ghost" onClick={onClose}>
            关闭设置
          </Button>
        </div>
        <SettingsPanel {...settingsProps} showHeading={false} />
      </aside>
    </div>
  );
}

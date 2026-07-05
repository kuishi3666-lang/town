import { forwardRef } from "react";
import { BACKGROUND_MUSIC_TRACKS } from "../audio/audioAssets";
import type { AudioSettings } from "../audio/audioSettings";
import { IMMERSION_REWARD_TIERS } from "../rewards/rewardRules";
import {
  DEFAULT_TIMER_SETTINGS,
  type BreakTimerKind,
  type TimerSettings,
} from "../timer/timerEngine";
import type { TimerNotificationPermission } from "../notifications/timerNotifications";
import { Button } from "../ui/Button";

export type SettingsPanelProps = {
  timerSettings: TimerSettings;
  audioSettings: AudioSettings;
  defaultTimerSettings?: TimerSettings;
  notificationPermission: TimerNotificationPermission;
  suggestedBreakKind: BreakTimerKind;
  highlighted?: boolean;
  showHeading?: boolean;
  onUpdateTimerSettings: (settings: Partial<TimerSettings>) => void;
  onUpdateAudioSettings: (settings: Partial<AudioSettings>) => void;
  onResetTimerSettings: () => void;
  onRequestNotifications: () => void;
};

function notificationLabel(permission: TimerNotificationPermission) {
  if (permission === "granted") return "通知已开启";
  if (permission === "denied") return "通知已关闭";
  if (permission === "unsupported") return "通知不可用";
  return "开启通知";
}

function breakKindLabel(kind: BreakTimerKind) {
  return kind === "long-break" ? "长休息" : "短休息";
}

export const SettingsPanel = forwardRef<HTMLElement, SettingsPanelProps>(
  function SettingsPanel(
    {
      timerSettings,
      audioSettings,
      defaultTimerSettings = DEFAULT_TIMER_SETTINGS,
      notificationPermission,
      suggestedBreakKind,
      highlighted = false,
      showHeading = true,
      onUpdateTimerSettings,
      onUpdateAudioSettings,
      onResetTimerSettings,
      onRequestNotifications,
    },
    ref,
  ) {
  function updateSetting<Key extends keyof TimerSettings>(
    key: Key,
    value: number,
  ) {
    onUpdateTimerSettings({ [key]: value } as Partial<TimerSettings>);
  }

  function updateAudioSetting<Key extends keyof AudioSettings>(
    key: Key,
    value: AudioSettings[Key],
  ) {
    onUpdateAudioSettings({ [key]: value } as Partial<AudioSettings>);
  }

  const reminderLabel = notificationLabel(notificationPermission);

  return (
    <section
      ref={ref}
      className={`settings-panel ${highlighted ? "is-highlighted" : ""}`}
      aria-label="番茄设置"
    >
      {showHeading ? (
        <div className="panel-heading">
          <span className="panel-kicker">控制台</span>
          <h2>设置</h2>
        </div>
      ) : null}

      <div className="settings-summary-grid">
        <div>
          <span>下一次建议</span>
          <strong>{breakKindLabel(suggestedBreakKind)}</strong>
        </div>
        <div>
          <span>默认专注</span>
          <strong>{defaultTimerSettings.focusMinutes} 分钟</strong>
        </div>
      </div>

      <div className="settings-control-grid" aria-label="计时长度设置">
        <label className="settings-control">
          <span>专注分钟</span>
          <input
            type="number"
            min={1}
            max={120}
            value={timerSettings.focusMinutes}
            onChange={(event) =>
              updateSetting("focusMinutes", Number(event.target.value))
            }
          />
        </label>
        <label className="settings-control">
          <span>短休分钟</span>
          <input
            type="number"
            min={1}
            max={30}
            value={timerSettings.shortBreakMinutes}
            onChange={(event) =>
              updateSetting("shortBreakMinutes", Number(event.target.value))
            }
          />
        </label>
        <label className="settings-control">
          <span>长休分钟</span>
          <input
            type="number"
            min={1}
            max={60}
            value={timerSettings.longBreakMinutes}
            onChange={(event) =>
              updateSetting("longBreakMinutes", Number(event.target.value))
            }
          />
        </label>
        <label className="settings-control">
          <span>长休间隔</span>
          <input
            type="number"
            min={2}
            max={12}
            value={timerSettings.longBreakEvery}
            onChange={(event) =>
              updateSetting("longBreakEvery", Number(event.target.value))
            }
          />
        </label>
      </div>

      <div className="settings-inline-actions">
        <Button type="button" variant="ghost" onClick={onResetTimerSettings}>
          恢复默认
        </Button>
        <Button
          type="button"
          disabled={notificationPermission !== "default"}
          onClick={onRequestNotifications}
        >
          {reminderLabel}
        </Button>
      </div>

      <div className="settings-audio-card" aria-label="声音设置">
        <div className="history-section-heading">
          <strong>声音设置</strong>
          <span>背景音乐和专注提示音</span>
        </div>
        <div className="settings-control-grid">
          <label className="settings-control">
            <span>背景音乐</span>
            <select
              value={audioSettings.selectedTrackId}
              onChange={(event) =>
                updateAudioSetting("selectedTrackId", event.target.value)
              }
            >
              {BACKGROUND_MUSIC_TRACKS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.url ? track.label : `${track.label}（待补充）`}
                </option>
              ))}
            </select>
          </label>
          <label className="settings-control">
            <span>音量</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioSettings.volume}
              onChange={(event) =>
                updateAudioSetting("volume", Number(event.target.value))
              }
            />
          </label>
        </div>
        <div className="settings-toggle-list">
          <label>
            <input
              type="checkbox"
              checked={audioSettings.musicEnabled}
              onChange={(event) =>
                updateAudioSetting("musicEnabled", event.target.checked)
              }
            />
            <span>启用背景音乐</span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={audioSettings.cueEnabled}
              onChange={(event) =>
                updateAudioSetting("cueEnabled", event.target.checked)
              }
            />
            <span>启用提示音</span>
          </label>
        </div>
      </div>

      <div className="settings-immersion-card" aria-label="沉浸奖励设置">
        <div className="history-section-heading">
          <strong>沉浸奖励</strong>
          <span>正向计时按时长生成建筑</span>
        </div>
        <div className="settings-immersion-list">
          {IMMERSION_REWARD_TIERS.map((tier) => (
            <div className="settings-tier-card" key={tier.id}>
              <span>{tier.label}</span>
              <strong>Lv.{tier.buildingLevel}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
  },
);

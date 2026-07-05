import { useEffect } from "react";
import type { TimerNotificationPermission } from "../notifications/timerNotifications";
import { IMMERSION_REWARD_TIERS } from "../rewards/rewardRules";
import type { Task } from "../tasks/taskTypes";
import { Button } from "../ui/Button";
import {
  isCountUpSession,
  plannedSecondsForTimer,
  remainingSeconds,
  type BreakTimerKind,
  type FocusSession,
  type TimerSettings,
  type TodayFocusStats,
  type TimerMode,
} from "./timerEngine";

type TimerPanelProps = {
  activeTask: Task | null;
  activeSession: FocusSession | null;
  timerMode: TimerMode;
  timerSettings: TimerSettings;
  onStart: () => void;
  onTick: () => void;
  onComplete: () => void;
  onPause: () => void;
  onResume: () => void;
  onAbandon: () => void;
  onStartImmersion: () => void;
  onStartBreak: (kind: BreakTimerKind) => void;
  pendingBreakKind: BreakTimerKind | null;
  notificationPermission: TimerNotificationPermission;
  onRequestNotifications: () => void;
  onUpdateTimerSettings: (settings: Partial<TimerSettings>) => void;
  todayStats?: TodayFocusStats;
  todayBuildingCount?: number;
  suggestedBreakKind?: BreakTimerKind;
};

function formatSeconds(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(safeSeconds % 60)
    .toString()
    .padStart(2, "0");
  if (hours > 0) return `${hours}:${minutes}:${seconds}`;
  return `${minutes}:${seconds}`;
}

export function TimerPanel({
  activeTask,
  activeSession,
  timerMode,
  timerSettings,
  onStart,
  onTick,
  onComplete,
  onPause,
  onResume,
  onAbandon,
  onStartImmersion,
  onStartBreak,
  pendingBreakKind,
  notificationPermission,
  onRequestNotifications,
  onUpdateTimerSettings,
  todayStats,
  todayBuildingCount = 0,
  suggestedBreakKind,
}: TimerPanelProps) {
  const isRunning = activeSession?.status === "running";
  const isPaused = activeSession?.status === "paused";
  const hasActiveSession = Boolean(activeSession);
  const activeSessionCountsUp =
    activeSession !== null && isCountUpSession(activeSession);
  const sessionLabel =
    activeSession?.kind === "short-break"
      ? "短休息"
      : activeSession?.kind === "long-break"
        ? "长休息"
        : activeSession?.kind === "immersion"
          ? "完全沉浸"
        : "专注";
  const remaining =
    activeSession && !activeSessionCountsUp
      ? remainingSeconds(activeSession)
      : plannedSecondsForTimer("focus", timerMode, timerSettings);
  const displaySeconds =
    activeSession && activeSessionCountsUp
      ? activeSession.focusedSeconds
      : remaining;
  const immersionSeconds =
    activeSession?.kind === "immersion" ? activeSession.focusedSeconds : 0;
  const pendingBreakLabel =
    pendingBreakKind === "long-break" ? "长休息" : "短休息";
  const completeActionText =
    activeSession?.kind === "immersion"
      ? "完成沉浸"
      : activeSession?.kind === "short-break" ||
          activeSession?.kind === "long-break"
        ? "完成休息"
        : "完成本轮";
  const statusText = activeSession
    ? isPaused
      ? `${sessionLabel}已暂停`
      : `正在${sessionLabel}`
    : activeTask
      ? "准备开始专注或休息"
      : "请选择一个任务";

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      onTick();
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRunning, onTick]);

  useEffect(() => {
    if (
      activeSession?.status === "running" &&
      !isCountUpSession(activeSession) &&
      remaining === 0
    ) {
      onComplete();
    }
  }, [activeSession, onComplete, remaining]);

  return (
    <section className="timer-panel">
      <h2>专注计时</h2>
      <div className="timer-face">{formatSeconds(displaySeconds)}</div>
      <p className="muted">
        {activeTask ? `当前任务：${activeTask.title}` : "请选择一个任务"}
      </p>
      <p className="timer-status">{statusText}</p>
      {!activeSession && pendingBreakKind ? (
        <div className="next-break-prompt" aria-label="下一步休息建议">
          <div>
            <span>下一步</span>
            <strong>建议开始{pendingBreakLabel}</strong>
          </div>
          <Button type="button" onClick={() => onStartBreak(pendingBreakKind)}>
            开始{pendingBreakLabel}
          </Button>
        </div>
      ) : null}
      {todayStats ? (
        <div className="timer-stat-grid" aria-label="今日专注统计">
          <div>
            <span>今日番茄</span>
            <strong>{todayStats.completedFocusCount}</strong>
          </div>
          <div>
            <span>专注分钟</span>
            <strong>{todayStats.totalFocusMinutes}</strong>
          </div>
          <div>
            <span>今日建筑</span>
            <strong>{todayBuildingCount}</strong>
          </div>
        </div>
      ) : null}
      <div className="immersion-module" aria-label="完全沉浸模式">
        <div className="immersion-module-copy">
          <span>完全沉浸模式</span>
          <strong>
            {activeSession?.kind === "immersion"
              ? formatSeconds(activeSession.focusedSeconds)
              : "正向计时"}
          </strong>
        </div>
        <div className="immersion-tier-list" aria-label="沉浸建筑档位">
          {IMMERSION_REWARD_TIERS.map((tier) => (
            <div
              className={`immersion-tier ${
                immersionSeconds >= tier.minimumSeconds ? "is-unlocked" : ""
              }`}
              key={tier.id}
            >
              <span>{tier.label}</span>
              <strong>Lv.{tier.buildingLevel}</strong>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          disabled={!activeTask || hasActiveSession}
          onClick={onStartImmersion}
        >
          开始沉浸
        </Button>
      </div>
      <div className="timer-actions">
        <Button
          type="button"
          variant="primary"
          disabled={!activeTask || hasActiveSession}
          onClick={onStart}
        >
          开始专注
        </Button>
        <Button type="button" disabled={!isRunning} onClick={onPause}>
          暂停
        </Button>
        <Button type="button" disabled={!isPaused} onClick={onResume}>
          继续
        </Button>
        <Button type="button" disabled={!hasActiveSession} onClick={onComplete}>
          {completeActionText}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={!hasActiveSession}
          onClick={onAbandon}
        >
          放弃本轮
        </Button>
        <Button
          type="button"
          disabled={!activeTask || hasActiveSession}
          onClick={() => onStartBreak("short-break")}
        >
          {suggestedBreakKind === "short-break" ? "建议短休息" : "短休息"}
        </Button>
        <Button
          type="button"
          disabled={!activeTask || hasActiveSession}
          onClick={() => onStartBreak("long-break")}
        >
          {suggestedBreakKind === "long-break" ? "建议长休息" : "长休息"}
        </Button>
      </div>
    </section>
  );
}

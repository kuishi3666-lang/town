import type { TaskCategory } from "../tasks/taskTypes";

export type TimerKind = "focus" | "immersion" | "short-break" | "long-break";
export type BreakTimerKind = Extract<TimerKind, "short-break" | "long-break">;
export type TimerMode =
  | "pomodoro"
  | "deep"
  | "flowtime"
  | "immersion"
  | "custom"
  | BreakTimerKind;
export type FocusSessionStatus =
  | "running"
  | "paused"
  | "completed"
  | "abandoned";
export type SessionReviewRating = 1 | 2 | 3 | 4 | 5;
export type SessionReviewNextAction = "break" | "focus" | "finish";
export type SessionReview = {
  rating: SessionReviewRating;
  note: string;
  nextAction: SessionReviewNextAction;
  reviewedAt: string;
};

export type FocusSession = {
  id: string;
  taskId: string;
  category: TaskCategory;
  kind: TimerKind;
  mode: TimerMode;
  plannedSeconds: number;
  focusedSeconds: number;
  startedAt: string;
  lastTickedAt?: string;
  endedAt: string | null;
  status: FocusSessionStatus;
  review?: SessionReview;
};

export type TimerSettings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakEvery: number;
};

export const TIMER_MODE_SECONDS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  deep: 50 * 60,
  flowtime: 0,
  immersion: 0,
  custom: 25 * 60,
  "short-break": 5 * 60,
  "long-break": 15 * 60,
};

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakEvery: 4,
};

export type TodayFocusStats = {
  completedFocusCount: number;
  totalFocusSeconds: number;
  totalFocusMinutes: number;
};

function clampNumber(
  value: number | undefined,
  fallback: number,
  min: number,
  max: number,
) {
  const normalized =
    typeof value === "number" && Number.isFinite(value)
      ? Math.round(value)
      : fallback;
  return Math.min(max, Math.max(min, normalized));
}

export function normalizeTimerSettings(
  settings: Partial<TimerSettings> | undefined,
): TimerSettings {
  return {
    focusMinutes: clampNumber(
      settings?.focusMinutes,
      DEFAULT_TIMER_SETTINGS.focusMinutes,
      1,
      120,
    ),
    shortBreakMinutes: clampNumber(
      settings?.shortBreakMinutes,
      DEFAULT_TIMER_SETTINGS.shortBreakMinutes,
      1,
      30,
    ),
    longBreakMinutes: clampNumber(
      settings?.longBreakMinutes,
      DEFAULT_TIMER_SETTINGS.longBreakMinutes,
      1,
      60,
    ),
    longBreakEvery: clampNumber(
      settings?.longBreakEvery,
      DEFAULT_TIMER_SETTINGS.longBreakEvery,
      2,
      12,
    ),
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isFocusSession(session: FocusSession): boolean {
  return session.kind === "focus" || session.kind === "immersion";
}

export function isCountUpSession(session: FocusSession): boolean {
  return session.mode === "flowtime" || session.kind === "immersion";
}

export function remainingSeconds(session: FocusSession): number {
  if (isCountUpSession(session)) return 0;
  return Math.max(0, session.plannedSeconds - session.focusedSeconds);
}

export function plannedSecondsForTimer(
  kind: TimerKind,
  mode: TimerMode,
  settings: TimerSettings,
): number {
  const normalizedSettings = normalizeTimerSettings(settings);

  if (kind === "short-break") {
    return normalizedSettings.shortBreakMinutes * 60;
  }

  if (kind === "long-break") {
    return normalizedSettings.longBreakMinutes * 60;
  }

  if (kind === "immersion" || mode === "flowtime" || mode === "immersion") {
    return 0;
  }

  return normalizedSettings.focusMinutes * 60;
}

export function getSuggestedBreakKind(
  sessions: FocusSession[],
  settings: TimerSettings,
): BreakTimerKind {
  const normalizedSettings = normalizeTimerSettings(settings);
  const completedFocusCount = sessions.filter(
    (session) => isFocusSession(session) && session.status === "completed",
  ).length;

  if (
    completedFocusCount > 0 &&
    completedFocusCount % normalizedSettings.longBreakEvery === 0
  ) {
    return "long-break";
  }

  return "short-break";
}

export function getTodayFocusStats(
  sessions: FocusSession[],
  now = new Date(),
): TodayFocusStats {
  const todayKey = getLocalDateKey(now);
  const completedToday = sessions.filter(
    (session) =>
      isFocusSession(session) &&
      session.status === "completed" &&
      session.endedAt &&
      getLocalDateKey(new Date(session.endedAt)) === todayKey,
  );
  const totalFocusSeconds = completedToday.reduce(
    (sum, session) => sum + session.focusedSeconds,
    0,
  );

  return {
    completedFocusCount: completedToday.length,
    totalFocusSeconds,
    totalFocusMinutes: Math.round(totalFocusSeconds / 60),
  };
}

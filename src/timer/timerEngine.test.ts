import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMER_SETTINGS,
  getSuggestedBreakKind,
  getTodayFocusStats,
  normalizeTimerSettings,
  plannedSecondsForTimer,
  remainingSeconds,
  type FocusSession,
} from "./timerEngine";

const baseSession: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 600,
  startedAt: "2026-07-02T09:00:00.000Z",
  endedAt: null,
  status: "running",
};

describe("remainingSeconds", () => {
  it("returns planned seconds minus focused seconds", () => {
    expect(remainingSeconds(baseSession)).toBe(900);
  });

  it("never returns a negative value", () => {
    expect(remainingSeconds({ ...baseSession, focusedSeconds: 2000 })).toBe(0);
  });

  it("returns 0 for flowtime mode", () => {
    expect(remainingSeconds({ ...baseSession, mode: "flowtime" })).toBe(0);
  });

  it("returns 0 for immersion mode because it counts upward", () => {
    expect(
      remainingSeconds({
        ...baseSession,
        kind: "immersion",
        mode: "immersion",
        plannedSeconds: 0,
        focusedSeconds: 3600,
      }),
    ).toBe(0);
  });
});

describe("timer settings", () => {
  it("normalizes settings into safe minute ranges", () => {
    expect(
      normalizeTimerSettings({
        focusMinutes: 0,
        shortBreakMinutes: 0,
        longBreakMinutes: 999,
        longBreakEvery: 1,
      }),
    ).toEqual({
      focusMinutes: 1,
      shortBreakMinutes: 1,
      longBreakMinutes: 60,
      longBreakEvery: 2,
    });
  });

  it("uses custom settings to plan focus and break sessions", () => {
    const settings = {
      ...DEFAULT_TIMER_SETTINGS,
      focusMinutes: 35,
      shortBreakMinutes: 7,
      longBreakMinutes: 20,
    };

    expect(plannedSecondsForTimer("focus", "pomodoro", settings)).toBe(35 * 60);
    expect(plannedSecondsForTimer("short-break", "short-break", settings)).toBe(
      7 * 60,
    );
    expect(plannedSecondsForTimer("long-break", "long-break", settings)).toBe(
      20 * 60,
    );
    expect(plannedSecondsForTimer("focus", "flowtime", settings)).toBe(0);
    expect(plannedSecondsForTimer("immersion", "immersion", settings)).toBe(0);
  });

  it("suggests a long break after the configured focus interval", () => {
    const sessions = Array.from({ length: 4 }, (_, index) => ({
      ...baseSession,
      id: `session-${index}`,
      focusedSeconds: 1500,
      endedAt: `2026-07-04T1${index}:25:00.000Z`,
      status: "completed" as const,
    }));

    expect(
      getSuggestedBreakKind(sessions, {
        ...DEFAULT_TIMER_SETTINGS,
        longBreakEvery: 4,
      }),
    ).toBe("long-break");
    expect(
      getSuggestedBreakKind(sessions.slice(0, 3), {
        ...DEFAULT_TIMER_SETTINGS,
        longBreakEvery: 4,
      }),
    ).toBe("short-break");
  });
});

describe("getTodayFocusStats", () => {
  it("counts only completed focus sessions from the current local day", () => {
    const sessions: FocusSession[] = [
      {
        ...baseSession,
        id: "today-1",
        focusedSeconds: 1500,
        endedAt: "2026-07-04T09:25:00.000Z",
        status: "completed",
      },
      {
        ...baseSession,
        id: "today-2",
        focusedSeconds: 600,
        endedAt: "2026-07-04T10:10:00.000Z",
        status: "completed",
      },
      {
        ...baseSession,
        id: "today-break",
        kind: "short-break",
        mode: "short-break",
        focusedSeconds: 300,
        endedAt: "2026-07-04T10:15:00.000Z",
        status: "completed",
      },
      {
        ...baseSession,
        id: "today-immersion",
        kind: "immersion",
        mode: "immersion",
        plannedSeconds: 0,
        focusedSeconds: 1800,
        endedAt: "2026-07-04T11:30:00.000Z",
        status: "completed",
      },
      {
        ...baseSession,
        id: "abandoned",
        focusedSeconds: 400,
        endedAt: "2026-07-04T11:00:00.000Z",
        status: "abandoned",
      },
      {
        ...baseSession,
        id: "yesterday",
        focusedSeconds: 1500,
        endedAt: "2026-07-03T09:25:00.000Z",
        status: "completed",
      },
    ];

    expect(
      getTodayFocusStats(sessions, new Date("2026-07-04T12:00:00.000Z")),
    ).toEqual({
      completedFocusCount: 3,
      totalFocusSeconds: 3900,
      totalFocusMinutes: 65,
    });
  });
});

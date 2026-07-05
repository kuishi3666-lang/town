import { describe, expect, it } from "vitest";
import type { FocusSession } from "../timer/timerEngine";
import { formatTimerPageTitle } from "./timerNotifications";

const focusSession: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 120,
  startedAt: "2026-07-05T09:00:00.000Z",
  endedAt: null,
  status: "running",
};

describe("formatTimerPageTitle", () => {
  it("shows remaining time and current mode in the page title", () => {
    expect(formatTimerPageTitle(focusSession)).toBe("23:00 专注中 · 叠城番茄钟");
  });

  it("shows elapsed time for immersion mode", () => {
    expect(
      formatTimerPageTitle({
        ...focusSession,
        kind: "immersion",
        mode: "immersion",
        plannedSeconds: 0,
        focusedSeconds: 3661,
      }),
    ).toBe("1:01:01 沉浸中 · 叠城番茄钟");
  });
});

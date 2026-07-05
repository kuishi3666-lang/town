import { describe, expect, it } from "vitest";
import type { FocusSession } from "../timer/timerEngine";
import {
  createRewardForCompletedSession,
  getImmersionRewardTier,
} from "./rewardRules";

const completedSession: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 1500,
  startedAt: "2026-07-02T09:00:00.000Z",
  endedAt: "2026-07-02T09:25:00.000Z",
  status: "completed",
};

describe("createRewardForCompletedSession", () => {
  it("creates a basic study building reward for a completed study session", () => {
    const reward = createRewardForCompletedSession(
      completedSession,
      "2026-07-02T09:25:00.000Z",
    );

    expect(reward).toEqual({
      id: "reward-session-1",
      sessionId: "session-1",
      category: "study",
      rewardType: "basic-building",
      buildingKey: "study-book-house",
      grantedAt: "2026-07-02T09:25:00.000Z",
      claimed: false,
    });
  });

  it("rejects unfinished sessions", () => {
    expect(() =>
      createRewardForCompletedSession(
        { ...completedSession, status: "paused" },
        "2026-07-02T09:25:00.000Z",
      ),
    ).toThrow("Only completed sessions can create rewards.");
  });

  it("does not create an immersion reward before 30 minutes", () => {
    const reward = createRewardForCompletedSession(
      {
        ...completedSession,
        id: "immersion-short",
        kind: "immersion",
        mode: "immersion",
        plannedSeconds: 0,
        focusedSeconds: 29 * 60,
      },
      "2026-07-02T09:29:00.000Z",
    );

    expect(reward).toBeNull();
  });

  it("maps immersion duration to tiered building levels", () => {
    expect(getImmersionRewardTier(30 * 60)?.buildingLevel).toBe(1);
    expect(getImmersionRewardTier(60 * 60)?.buildingLevel).toBe(2);
    expect(getImmersionRewardTier(2 * 60 * 60)?.buildingLevel).toBe(3);
    expect(getImmersionRewardTier(3 * 60 * 60)?.buildingLevel).toBe(4);
  });

  it("creates a higher-level reward for a long immersion session", () => {
    const reward = createRewardForCompletedSession(
      {
        ...completedSession,
        id: "immersion-2h",
        kind: "immersion",
        mode: "immersion",
        plannedSeconds: 0,
        focusedSeconds: 2 * 60 * 60,
      },
      "2026-07-02T11:00:00.000Z",
    );

    expect(reward).toMatchObject({
      id: "reward-immersion-2h",
      buildingLevel: 3,
      immersionTier: "2h",
      buildingKey: "study-book-house",
    });
  });
});

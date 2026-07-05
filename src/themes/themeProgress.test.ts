import { describe, expect, it } from "vitest";
import type { RewardToken } from "../rewards/rewardRules";
import type { TaskCategory } from "../tasks/taskTypes";
import {
  CATEGORY_THEME_ROUTES,
  createThemeProgressFromRewards,
} from "./themeProgress";

function reward(category: TaskCategory, index: number): RewardToken {
  return {
    id: `reward-${category}-${index}`,
    sessionId: `session-${category}-${index}`,
    category,
    rewardType: "basic-building",
    buildingKey: `${category}-building`,
    grantedAt: "2026-07-04T00:00:00.000Z",
    claimed: false,
  };
}

describe("theme progress", () => {
  it("defines a theme route for every task category", () => {
    expect(Object.keys(CATEGORY_THEME_ROUTES).sort()).toEqual([
      "custom",
      "exercise",
      "reading",
      "rest",
      "study",
      "work",
    ]);

    Object.values(CATEGORY_THEME_ROUTES).forEach((route) => {
      expect(route.stages.map((stage) => stage.requiredFocusCount)).toEqual([
        0, 1, 3, 9, 18,
      ]);
      expect(route.accentColor).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  it("uses reward history to calculate current and next theme stages", () => {
    const rewards = [
      reward("study", 1),
      reward("study", 2),
      reward("study", 3),
      reward("study", 4),
      reward("work", 1),
      reward("work", 2),
    ];

    const progress = createThemeProgressFromRewards(rewards);

    expect(progress.study.totalFocusCount).toBe(4);
    expect(progress.study.currentStage.requiredFocusCount).toBe(3);
    expect(progress.study.nextStage?.requiredFocusCount).toBe(9);
    expect(progress.study.remainingToNextStage).toBe(5);
    expect(progress.study.stageProgressRatio).toBeCloseTo(1 / 6);

    expect(progress.work.totalFocusCount).toBe(2);
    expect(progress.work.currentStage.requiredFocusCount).toBe(1);
    expect(progress.work.nextStage?.requiredFocusCount).toBe(3);
    expect(progress.work.remainingToNextStage).toBe(1);
  });

  it("keeps empty and completed themes in stable states", () => {
    const rewards = Array.from({ length: 19 }, (_, index) =>
      reward("custom", index),
    );

    const progress = createThemeProgressFromRewards(rewards);

    expect(progress.reading.totalFocusCount).toBe(0);
    expect(progress.reading.currentStage.requiredFocusCount).toBe(0);
    expect(progress.reading.nextStage?.requiredFocusCount).toBe(1);
    expect(progress.reading.remainingToNextStage).toBe(1);

    expect(progress.custom.currentStage.requiredFocusCount).toBe(18);
    expect(progress.custom.nextStage).toBeNull();
    expect(progress.custom.remainingToNextStage).toBe(0);
    expect(progress.custom.stageProgressRatio).toBe(1);
  });
});

import { describe, expect, it } from "vitest";
import type { RewardToken } from "../rewards/rewardRules";
import type { Task } from "../tasks/taskTypes";
import type { FocusSession } from "../timer/timerEngine";
import { buildFocusReview } from "./focusReview";

const tasks: Task[] = [
  {
    id: "task-study",
    title: "复习数学",
    category: "study",
    plannedPomodoros: 3,
    completedPomodoros: 2,
    status: "active",
    createdAt: "2026-07-04T08:00:00",
    updatedAt: "2026-07-04T09:25:00",
  },
  {
    id: "task-work",
    title: "写方案",
    category: "work",
    plannedPomodoros: 1,
    completedPomodoros: 1,
    status: "done",
    createdAt: "2026-07-04T10:00:00",
    updatedAt: "2026-07-04T10:30:00",
  },
];

const sessions: FocusSession[] = [
  {
    id: "focus-today-study",
    taskId: "task-study",
    category: "study",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1500,
    focusedSeconds: 1500,
    startedAt: "2026-07-04T09:00:00",
    endedAt: "2026-07-04T09:25:00",
    status: "completed",
  },
  {
    id: "focus-today-work",
    taskId: "task-work",
    category: "work",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1800,
    focusedSeconds: 1800,
    startedAt: "2026-07-04T10:00:00",
    endedAt: "2026-07-04T10:30:00",
    status: "completed",
    review: {
      rating: 4,
      note: "方案大纲完成",
      nextAction: "break",
      reviewedAt: "2026-07-04T10:31:00",
    },
  },
  {
    id: "break-today",
    taskId: "task-study",
    category: "study",
    kind: "short-break",
    mode: "short-break",
    plannedSeconds: 300,
    focusedSeconds: 300,
    startedAt: "2026-07-04T09:25:00",
    endedAt: "2026-07-04T09:30:00",
    status: "completed",
  },
  {
    id: "focus-yesterday-study",
    taskId: "task-study",
    category: "study",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1200,
    focusedSeconds: 1200,
    startedAt: "2026-07-03T08:00:00",
    endedAt: "2026-07-03T08:20:00",
    status: "completed",
  },
  {
    id: "abandoned",
    taskId: "task-study",
    category: "study",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1500,
    focusedSeconds: 600,
    startedAt: "2026-07-04T11:00:00",
    endedAt: "2026-07-04T11:10:00",
    status: "abandoned",
  },
];

const rewards: RewardToken[] = [
  {
    id: "reward-focus-today-study",
    sessionId: "focus-today-study",
    category: "study",
    rewardType: "basic-building",
    buildingKey: "study-book-house",
    grantedAt: "2026-07-04T09:25:00",
    claimed: false,
  },
  {
    id: "reward-focus-today-work",
    sessionId: "focus-today-work",
    category: "work",
    rewardType: "basic-building",
    buildingKey: "workshop",
    grantedAt: "2026-07-04T10:30:00",
    claimed: false,
  },
];

describe("buildFocusReview", () => {
  it("summarizes today, week, task review, and recent focus sessions", () => {
    const review = buildFocusReview({
      tasks,
      sessions,
      rewards,
      now: new Date("2026-07-04T12:00:00"),
    });

    expect(review.today).toMatchObject({
      focusCount: 2,
      focusMinutes: 55,
      rewardCount: 2,
      breakCount: 1,
    });
    expect(review.week).toMatchObject({
      focusCount: 3,
      focusMinutes: 75,
      rewardCount: 2,
    });
    expect(review.weeklyCategoryShares).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          category: "study",
          minutes: 45,
          ratio: expect.closeTo(45 / 80, 4),
        }),
        expect.objectContaining({
          category: "work",
          minutes: 30,
          ratio: expect.closeTo(30 / 80, 4),
        }),
        expect.objectContaining({
          category: "rest",
          minutes: 5,
          ratio: expect.closeTo(5 / 80, 4),
        }),
      ]),
    );
    expect(review.insights).toMatchObject({
      reviewedFocusCount: 1,
      averageReviewRating: 4,
      longestFocusMinutes: 30,
    });
    expect(review.insights.reviewCompletionRatio).toBeCloseTo(1 / 3);
    expect(review.insights.bestFocusDay?.dateKey).toBe("2026-07-04");
    expect(review.insights.topCategory).toMatchObject({
      category: "study",
      minutes: 45,
    });
    expect(
      review.taskReviews.find((taskReview) => taskReview.taskId === "task-study"),
    ).toMatchObject({
      taskId: "task-study",
      title: "复习数学",
      focusCount: 2,
      focusMinutes: 45,
      progressText: "2/3 轮",
    });
    expect(review.recentFocusSessions[0]).toMatchObject({
      sessionId: "focus-today-work",
      taskTitle: "写方案",
      focusMinutes: 30,
      generatedBuilding: true,
      reviewRating: 4,
      reviewNote: "方案大纲完成",
    });
  });

  it("breaks each day down by category share including break time as rest", () => {
    const review = buildFocusReview({
      tasks,
      sessions,
      rewards,
      now: new Date("2026-07-04T12:00:00"),
    });

    const today = review.dailySeries.find(
      (day) => day.dateKey === "2026-07-04",
    );

    expect(today).toMatchObject({
      focusMinutes: 55,
      breakMinutes: 5,
      totalMinutes: 60,
    });
    expect(today?.categoryShares).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          category: "study",
          minutes: 25,
          ratio: expect.closeTo(25 / 60, 4),
        }),
        expect.objectContaining({
          category: "work",
          minutes: 30,
          ratio: expect.closeTo(30 / 60, 4),
        }),
        expect.objectContaining({
          category: "rest",
          minutes: 5,
          ratio: expect.closeTo(5 / 60, 4),
        }),
      ]),
    );
  });
});

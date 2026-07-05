import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { FocusReview } from "./focusReview";
import { FocusReviewPanel } from "./FocusReviewPanel";

const review: FocusReview = {
  today: {
    focusCount: 2,
    focusMinutes: 55,
    rewardCount: 2,
    breakCount: 1,
  },
  week: {
    focusCount: 3,
    focusMinutes: 75,
    rewardCount: 2,
    breakCount: 1,
  },
  dailySeries: [
    {
      dateKey: "2026-07-03",
      focusCount: 1,
      focusMinutes: 20,
      breakMinutes: 0,
      totalMinutes: 20,
      categoryShares: [
        {
          category: "study",
          categoryLabel: "Study",
          minutes: 20,
          ratio: 1,
        },
      ],
    },
    {
      dateKey: "2026-07-04",
      focusCount: 2,
      focusMinutes: 55,
      breakMinutes: 5,
      totalMinutes: 60,
      categoryShares: [
        {
          category: "study",
          categoryLabel: "Study",
          minutes: 25,
          ratio: 25 / 60,
        },
        {
          category: "work",
          categoryLabel: "Work",
          minutes: 30,
          ratio: 30 / 60,
        },
        {
          category: "rest",
          categoryLabel: "Rest",
          minutes: 5,
          ratio: 5 / 60,
        },
      ],
    },
  ],
  weeklyCategoryShares: [
    {
      category: "study",
      categoryLabel: "Study",
      minutes: 45,
      ratio: 45 / 80,
    },
    {
      category: "work",
      categoryLabel: "Work",
      minutes: 30,
      ratio: 30 / 80,
    },
    {
      category: "rest",
      categoryLabel: "Rest",
      minutes: 5,
      ratio: 5 / 80,
    },
  ],
  insights: {
    reviewedFocusCount: 1,
    reviewCompletionRatio: 1 / 3,
    averageReviewRating: 5,
    bestFocusDay: {
      dateKey: "2026-07-04",
      focusCount: 2,
      focusMinutes: 55,
      breakMinutes: 5,
      totalMinutes: 60,
      categoryShares: [
        {
          category: "study",
          categoryLabel: "Study",
          minutes: 25,
          ratio: 25 / 60,
        },
      ],
    },
    topCategory: {
      category: "study",
      categoryLabel: "Study",
      minutes: 45,
      ratio: 45 / 80,
    },
    longestFocusMinutes: 30,
  },
  taskReviews: [
    {
      taskId: "task-study",
      title: "Math review",
      category: "study",
      categoryLabel: "Study",
      status: "active",
      plannedPomodoros: 3,
      completedPomodoros: 2,
      focusCount: 2,
      focusMinutes: 45,
      rewardCount: 1,
      progressText: "2/3 rounds",
      lastCompletedAt: "2026-07-04T09:25:00",
    },
  ],
  recentFocusSessions: [
    {
      sessionId: "focus-today-work",
      taskId: "task-work",
      taskTitle: "Write brief",
      category: "work",
      categoryLabel: "Work",
      focusMinutes: 30,
      endedAt: "2026-07-04T10:30:00",
      generatedBuilding: true,
      reviewRating: 5,
      reviewNote: "完成了初稿",
    },
  ],
};

describe("FocusReviewPanel", () => {
  it("renders summary, task review, and recent focus sessions", () => {
    render(<FocusReviewPanel review={review} />);

    expect(screen.getAllByText("60").length).toBeGreaterThan(0);
    expect(screen.getByText("本周概览")).toBeTruthy();
    expect(screen.getByText("平均评分")).toBeTruthy();
    expect(screen.getByText("5.0")).toBeTruthy();
    expect(screen.getByText("复盘率")).toBeTruthy();
    expect(screen.getByText("33%")).toBeTruthy();
    expect(screen.getByText("本周重心")).toBeTruthy();
    expect(screen.getByText(/Study · 45 分钟/)).toBeTruthy();
    expect(screen.getByText("Math review")).toBeTruthy();
    expect(screen.getByText(/2\/3 rounds/)).toBeTruthy();
    expect(screen.getByText("Write brief")).toBeTruthy();
    expect(screen.getByText("评分 5")).toBeTruthy();
    expect(screen.getByText("完成了初稿")).toBeTruthy();
  });

  it("renders daily category shares as donut charts", () => {
    const { container } = render(<FocusReviewPanel review={review} />);

    expect(container.querySelector(".category-share-panel")).toBeTruthy();
    expect(
      container.querySelectorAll(".category-share-day .category-share-donut"),
    ).toHaveLength(2);
    const legendText =
      container.querySelector(".category-share-legend")?.textContent ?? "";
    expect(legendText).toContain("Study");
    expect(legendText).toContain("Work");
    expect(legendText).toContain("Rest");
  });
});

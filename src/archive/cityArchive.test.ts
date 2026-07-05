import { describe, expect, it } from "vitest";
import type { BuildingInstance } from "../city/cityTypes";
import type { RewardToken } from "../rewards/rewardRules";
import type { Task } from "../tasks/taskTypes";
import type { FocusSession } from "../timer/timerEngine";
import { buildCityArchive } from "./cityArchive";

const tasks: Task[] = [
  {
    id: "task-study",
    title: "复习数学",
    category: "study",
    plannedPomodoros: 2,
    completedPomodoros: 1,
    status: "active",
    createdAt: "2026-07-04T08:00:00.000Z",
    updatedAt: "2026-07-04T09:25:00.000Z",
  },
  {
    id: "task-work",
    title: "写方案",
    category: "work",
    plannedPomodoros: 1,
    completedPomodoros: 1,
    status: "done",
    createdAt: "2026-07-05T09:00:00.000Z",
    updatedAt: "2026-07-05T09:30:00.000Z",
  },
];

const sessions: FocusSession[] = [
  {
    id: "focus-study",
    taskId: "task-study",
    category: "study",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1500,
    focusedSeconds: 1500,
    startedAt: "2026-07-04T09:00:00.000Z",
    endedAt: "2026-07-04T09:25:00.000Z",
    status: "completed",
  },
  {
    id: "focus-work",
    taskId: "task-work",
    category: "work",
    kind: "focus",
    mode: "pomodoro",
    plannedSeconds: 1800,
    focusedSeconds: 1800,
    startedAt: "2026-07-05T09:00:00.000Z",
    endedAt: "2026-07-05T09:30:00.000Z",
    status: "completed",
  },
  {
    id: "break-work",
    taskId: "task-work",
    category: "work",
    kind: "short-break",
    mode: "short-break",
    plannedSeconds: 300,
    focusedSeconds: 300,
    startedAt: "2026-07-05T09:30:00.000Z",
    endedAt: "2026-07-05T09:35:00.000Z",
    status: "completed",
  },
];

const rewards: RewardToken[] = [
  {
    id: "reward-study",
    sessionId: "focus-study",
    category: "study",
    rewardType: "basic-building",
    buildingKey: "study-book-house",
    grantedAt: "2026-07-04T09:25:00.000Z",
    claimed: false,
  },
  {
    id: "reward-work",
    sessionId: "focus-work",
    category: "work",
    rewardType: "basic-building",
    buildingKey: "workshop",
    grantedAt: "2026-07-05T09:30:00.000Z",
    claimed: false,
  },
];

const buildings: BuildingInstance[] = [
  {
    id: "building-study",
    buildingKey: "study-book-house",
    category: "study",
    level: 1,
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-04T09:25:00.000Z",
    sourceRewardIds: ["reward-study"],
  },
  {
    id: "building-work",
    buildingKey: "workshop",
    category: "work",
    level: 2,
    position: { x: 1, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-05T09:30:00.000Z",
    sourceRewardIds: ["reward-work"],
  },
  {
    id: "building-hidden",
    buildingKey: "workshop",
    category: "work",
    level: 1,
    position: { x: 2, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-05T09:20:00.000Z",
    sourceRewardIds: ["reward-work"],
    mergedIntoBuildingId: "building-work",
  },
];

describe("buildCityArchive", () => {
  it("summarizes lifetime focus, buildings, tasks, and catalog entries", () => {
    const archive = buildCityArchive({
      tasks,
      sessions,
      rewards,
      buildings,
    });

    expect(archive.summary).toMatchObject({
      totalFocusCount: 2,
      totalFocusMinutes: 55,
      totalBreakMinutes: 5,
      activeDayCount: 2,
      visibleBuildingCount: 2,
      completedTaskCount: 1,
      rewardCount: 2,
    });
    expect(archive.buildingCatalog).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "study-1",
          label: "学习 Lv.1",
          count: 1,
        }),
        expect.objectContaining({
          id: "work-2",
          label: "工作 Lv.2",
          count: 1,
        }),
      ]),
    );
    expect(archive.topCategories[0]).toMatchObject({
      category: "work",
      minutes: 30,
    });
  });
});

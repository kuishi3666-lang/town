import { describe, expect, it } from "vitest";
import { BUILDING_PLACEMENT_GRID_STEP } from "../city/cityEngine";
import type { CityState } from "../city/cityTypes";
import type { Task } from "../tasks/taskTypes";
import { DEFAULT_TIMER_SETTINGS } from "../timer/timerEngine";
import type { FocusSession } from "../timer/timerEngine";
import { appReducer } from "./appReducer";
import { seedState } from "./seedState";

const task: Task = {
  id: "task-1",
  title: "复习高数第二章",
  category: "study",
  plannedPomodoros: 1,
  completedPomodoros: 0,
  status: "active",
  createdAt: "2026-07-02T09:00:00.000Z",
  updatedAt: "2026-07-02T09:00:00.000Z",
};

const session: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 0,
  startedAt: "2026-07-02T09:00:00.000Z",
  endedAt: null,
  status: "running",
};

const upgradeReadyCity: CityState = {
  nextSlotIndex: 3,
  lastUpgradeBuildingIds: [],
  buildings: [0, 1, 2].map((index) => ({
    id: `building-${index}`,
    buildingKey: "study-book-house",
    category: "study",
    level: 1,
    position: { x: index, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-02T09:00:00.000Z",
    sourceRewardIds: [`reward-${index}`],
  })),
};

describe("appReducer", () => {
  it("adds and selects a task", () => {
    const state = appReducer(seedState, { type: "task/add", task });

    expect(state.tasks).toEqual([task]);
    expect(state.activeTaskId).toBe("task-1");
  });

  it("deletes a task and keeps historical city progress intact", () => {
    const secondTask: Task = {
      ...task,
      id: "task-2",
      title: "阅读资料",
      category: "reading",
    };
    const state = {
      ...seedState,
      tasks: [task, secondTask],
      activeTaskId: "task-1",
      activeSessionId: null,
      sessions: [
        {
          ...session,
          endedAt: "2026-07-02T09:25:00.000Z",
          status: "completed" as const,
        },
      ],
      rewards: [
        {
          id: "reward-1",
          sessionId: "session-1",
          category: "study" as const,
          rewardType: "basic-building" as const,
          buildingKey: "study-book-house",
          grantedAt: "2026-07-02T09:25:00.000Z",
          claimed: false,
        },
      ],
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:25:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
    };

    const deleted = appReducer(state, {
      type: "task/delete",
      taskId: "task-1",
    });

    expect(deleted.tasks).toEqual([secondTask]);
    expect(deleted.activeTaskId).toBe("task-2");
    expect(deleted.activeSessionId).toBeNull();
    expect(deleted.rewards).toHaveLength(1);
    expect(deleted.city.buildings).toHaveLength(1);
  });

  it("keeps a task while one of its sessions is active", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const deleted = appReducer(running, {
      type: "task/delete",
      taskId: "task-1",
    });

    expect(deleted.tasks).toEqual([task]);
    expect(deleted.activeTaskId).toBe("task-1");
    expect(deleted.activeSessionId).toBe("session-1");
    expect(deleted.sessions[0].status).toBe("running");
  });

  it("completes a session, grants a reward, and places a building", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const completed = appReducer(running, {
      type: "session/complete",
      sessionId: "session-1",
      completedAt: "2026-07-02T09:25:00.000Z",
    });

    expect(completed.sessions[0].status).toBe("completed");
    expect(completed.rewards).toHaveLength(1);
    expect(completed.city.buildings).toHaveLength(1);
    expect(completed.tasks[0].completedPomodoros).toBe(1);
    expect(completed.tasks[0].status).toBe("done");
  });

  it("suggests the next break after a completed focus session", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const completed = appReducer(running, {
      type: "session/complete",
      sessionId: "session-1",
      completedAt: "2026-07-02T09:25:00.000Z",
    });

    expect(completed.pendingBreakKind).toBe("short-break");
    expect(completed.pendingReviewSessionId).toBe("session-1");
  });

  it("stores a session review and can close the pending break prompt", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const completed = appReducer(running, {
      type: "session/complete",
      sessionId: "session-1",
      completedAt: "2026-07-02T09:25:00.000Z",
    });
    const reviewed = appReducer(completed, {
      type: "session/review-submit",
      sessionId: "session-1",
      review: {
        rating: 5,
        note: "完成了第二章错题整理",
        nextAction: "finish",
        reviewedAt: "2026-07-02T09:26:00.000Z",
      },
    });

    expect(reviewed.sessions[0].review).toEqual({
      rating: 5,
      note: "完成了第二章错题整理",
      nextAction: "finish",
      reviewedAt: "2026-07-02T09:26:00.000Z",
    });
    expect(reviewed.pendingReviewSessionId).toBeNull();
    expect(reviewed.pendingBreakKind).toBeNull();
  });

  it("uses tick timestamps so delayed ticks catch up elapsed time", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, {
      type: "session/start",
      session: {
        ...session,
        startedAt: "2026-07-02T09:00:00.000Z",
        lastTickedAt: "2026-07-02T09:00:00.000Z",
      },
    });
    const ticked = appReducer(running, {
      type: "session/tick",
      sessionId: "session-1",
      tickedAt: "2026-07-02T09:03:30.000Z",
    });

    expect(ticked.sessions[0].focusedSeconds).toBe(210);
    expect(ticked.sessions[0].lastTickedAt).toBe(
      "2026-07-02T09:03:30.000Z",
    );
  });

  it("resets the tick anchor when resuming so paused time is ignored", () => {
    const pausedSession: FocusSession = {
      ...session,
      status: "paused",
      focusedSeconds: 120,
      lastTickedAt: "2026-07-02T09:02:00.000Z",
    };
    const state = {
      ...seedState,
      tasks: [task],
      activeTaskId: task.id,
      activeSessionId: pausedSession.id,
      sessions: [pausedSession],
    };
    const resumed = appReducer(state, {
      type: "session/resume",
      sessionId: "session-1",
      resumedAt: "2026-07-02T09:10:00.000Z",
    });
    const ticked = appReducer(resumed, {
      type: "session/tick",
      sessionId: "session-1",
      tickedAt: "2026-07-02T09:10:05.000Z",
    });

    expect(ticked.sessions[0].focusedSeconds).toBe(125);
  });

  it("records short immersion without granting a building", () => {
    const immersionSession: FocusSession = {
      ...session,
      id: "immersion-short",
      kind: "immersion",
      mode: "immersion",
      plannedSeconds: 0,
      focusedSeconds: 25 * 60,
    };
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, {
      type: "session/start",
      session: immersionSession,
    });
    const completed = appReducer(running, {
      type: "session/complete",
      sessionId: "immersion-short",
      completedAt: "2026-07-02T09:25:00.000Z",
    });

    expect(completed.sessions[0]).toMatchObject({
      status: "completed",
      focusedSeconds: 25 * 60,
    });
    expect(completed.rewards).toHaveLength(0);
    expect(completed.city.buildings).toHaveLength(0);
    expect(completed.tasks[0].completedPomodoros).toBe(0);
    expect(completed.lastRewardMessage).toBe(
      "沉浸记录已保存，满 30 分钟才会生成建筑。",
    );
  });

  it("creates a tiered building from long immersion", () => {
    const immersionSession: FocusSession = {
      ...session,
      id: "immersion-2h",
      kind: "immersion",
      mode: "immersion",
      plannedSeconds: 0,
      focusedSeconds: 2 * 60 * 60,
    };
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, {
      type: "session/start",
      session: immersionSession,
    });
    const completed = appReducer(running, {
      type: "session/complete",
      sessionId: "immersion-2h",
      completedAt: "2026-07-02T11:00:00.000Z",
    });

    expect(completed.rewards[0]).toMatchObject({
      buildingLevel: 3,
      immersionTier: "2h",
    });
    expect(completed.city.buildings[0]).toMatchObject({
      level: 3,
      scale: 1.18,
    });
    expect(completed.tasks[0].completedPomodoros).toBe(1);
    expect(completed.lastRewardMessage).toContain("完全沉浸");
  });

  it("pauses, resumes, and only ticks running sessions", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const paused = appReducer(running, {
      type: "session/pause",
      sessionId: "session-1",
    });
    const tickedWhilePaused = appReducer(paused, {
      type: "session/tick",
      sessionId: "session-1",
      seconds: 30,
    });
    const resumed = appReducer(tickedWhilePaused, {
      type: "session/resume",
      sessionId: "session-1",
    });

    expect(paused.sessions[0].status).toBe("paused");
    expect(tickedWhilePaused.sessions[0].focusedSeconds).toBe(0);
    expect(resumed.sessions[0].status).toBe("running");
  });

  it("updates timer settings and clamps unsafe values", () => {
    const updated = appReducer(seedState, {
      type: "timer/settings-update",
      settings: {
        focusMinutes: 40,
        shortBreakMinutes: 0,
        longBreakMinutes: 90,
        longBreakEvery: 1,
      },
    });

    expect(updated.timerSettings).toEqual({
      ...DEFAULT_TIMER_SETTINGS,
      focusMinutes: 40,
      shortBreakMinutes: 1,
      longBreakMinutes: 60,
      longBreakEvery: 2,
    });
  });

  it("updates audio settings and clamps unsafe values", () => {
    const updated = appReducer(seedState, {
      type: "audio/settings-update",
      settings: {
        selectedTrackId: "ambient-4",
        volume: 2,
        musicEnabled: false,
        cueEnabled: false,
      },
    });

    expect(updated.audioSettings).toEqual({
      selectedTrackId: "ambient-4",
      volume: 1,
      musicEnabled: false,
      cueEnabled: false,
    });
  });

  it("abandons an active session without granting rewards or task progress", () => {
    const withTask = appReducer(seedState, { type: "task/add", task });
    const running = appReducer(withTask, { type: "session/start", session });
    const abandoned = appReducer(running, {
      type: "session/abandon",
      sessionId: "session-1",
      abandonedAt: "2026-07-02T09:10:00.000Z",
    });

    expect(abandoned.sessions[0]).toMatchObject({
      status: "abandoned",
      endedAt: "2026-07-02T09:10:00.000Z",
    });
    expect(abandoned.activeSessionId).toBeNull();
    expect(abandoned.rewards).toHaveLength(0);
    expect(abandoned.city.buildings).toHaveLength(0);
    expect(abandoned.tasks[0].completedPomodoros).toBe(0);
  });

  it("completes a break session without granting a building reward", () => {
    const breakSession: FocusSession = {
      ...session,
      id: "break-1",
      kind: "short-break",
      mode: "short-break",
      plannedSeconds: 300,
      focusedSeconds: 300,
    };
    const withTask = appReducer(seedState, { type: "task/add", task });
    const resting = appReducer(withTask, {
      type: "session/start",
      session: breakSession,
    });
    const completed = appReducer(resting, {
      type: "session/complete",
      sessionId: "break-1",
      completedAt: "2026-07-02T09:30:00.000Z",
    });

    expect(completed.sessions[0]).toMatchObject({
      status: "completed",
      endedAt: "2026-07-02T09:30:00.000Z",
    });
    expect(completed.activeSessionId).toBeNull();
    expect(completed.rewards).toHaveLength(0);
    expect(completed.city.buildings).toHaveLength(0);
    expect(completed.tasks[0].completedPomodoros).toBe(0);
    expect(completed.lastRewardMessage).toBe("短休息完成，可以开始下一轮专注。");
  });

  it("stores a structured settlement report and does not duplicate upgrades", () => {
    const settled = appReducer(
      { ...seedState, city: upgradeReadyCity },
      {
        type: "settlement/run",
        settledAt: "2026-07-02T22:00:00.000Z",
      },
    );

    expect(settled.lastSettlementReport?.upgradedBuildings).toHaveLength(1);
    expect(settled.settlementSummaries[0]).toContain("学习区升级了");
    expect(settled.city.buildings).toHaveLength(4);
    expect(settled.city.buildings.at(-1)?.level).toBe(2);

    const settledAgain = appReducer(settled, {
      type: "settlement/run",
      settledAt: "2026-07-02T23:00:00.000Z",
    });

    expect(settledAgain.lastSettlementReport?.upgradedBuildings).toHaveLength(0);
    expect(settledAgain.city.buildings).toHaveLength(4);
  });

  it("manually merges a selected settlement candidate and keeps children hidden", () => {
    const merged = appReducer(
      { ...seedState, city: upgradeReadyCity },
      {
        type: "settlement/merge-candidate",
        sourceBuildingIds: ["building-0", "building-1", "building-2"],
        mergedAt: "2026-07-02T22:00:00.000Z",
      },
    );
    const upgrade = merged.lastSettlementReport?.upgradedBuildings[0];

    expect(upgrade).toMatchObject({
      id: "settlement-study-2026-07-02T22:00:00.000Z-0",
      sourceBuildingIds: ["building-0", "building-1", "building-2"],
    });
    expect(merged.city.buildings).toHaveLength(4);
    expect(
      merged.city.buildings.filter(
        (building) => building.mergedIntoBuildingId === upgrade?.id,
      ),
    ).toHaveLength(3);
    expect(merged.selectedBuildingId).toBe(upgrade?.id);
  });

  it("can remove a merged parent and its children through the reducer", () => {
    const merged = appReducer(
      { ...seedState, city: upgradeReadyCity },
      {
        type: "settlement/merge-candidate",
        sourceBuildingIds: ["building-0", "building-1", "building-2"],
        mergedAt: "2026-07-02T22:00:00.000Z",
      },
    );
    const upgradeId = merged.lastSettlementReport?.upgradedBuildings[0]?.id;

    const deleted = appReducer(merged, {
      type: "building/delete",
      buildingId: upgradeId ?? "",
      mode: "with-children",
    });

    expect(deleted.city.buildings).toEqual([]);
    expect(deleted.selectedBuildingId).toBeNull();
  });

  it("moves, rotates, and auto-places a selected building", () => {
    const state = {
      ...seedState,
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
      selectedBuildingId: "building-1",
    };

    const moved = appReducer(state, {
      type: "building/move",
      buildingId: "building-1",
      delta: { x: 0.5, z: 0 },
    } as any);
    const rotated = appReducer(moved, {
      type: "building/rotate",
      buildingId: "building-1",
      radians: Math.PI / 2,
    } as any);
    const restored = appReducer(rotated, {
      type: "building/auto-place",
      buildingId: "building-1",
    } as any);

    expect(moved.city.buildings[0].position.x).toBe(0.5);
    expect(rotated.city.buildings[0].rotationY).toBeCloseTo(Math.PI / 2);
    expect(restored.city.buildings[0].position).toEqual({ x: 0, y: 0, z: 0 });
  });

  it("stores an absolute dragged building position", () => {
    const state = {
      ...seedState,
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
      selectedBuildingId: "building-1",
    };

    const placed = appReducer(state, {
      type: "building/set-position",
      buildingId: "building-1",
      position: { x: 1.4, y: 0, z: -0.7 },
    });

    expect(placed.city.buildings[0].position).toEqual({
      x: 1.4,
      y: 0,
      z: -0.7,
    });
    expect(placed.selectedBuildingId).toBe("building-1");
  });

  it("deletes a selected building without deleting its historical reward", () => {
    const state = {
      ...seedState,
      rewards: [
        {
          id: "reward-1",
          sessionId: "session-1",
          category: "study" as const,
          rewardType: "basic-building" as const,
          buildingKey: "study-book-house",
          grantedAt: "2026-07-02T09:25:00.000Z",
          claimed: false,
        },
      ],
      city: {
        nextSlotIndex: 2,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
          {
            id: "building-2",
            buildingKey: "bookshop",
            category: "reading" as const,
            level: 1 as const,
            position: { x: 1, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T10:00:00.000Z",
            sourceRewardIds: ["reward-2"],
          },
        ],
      },
      selectedBuildingId: "building-1",
      lastPlacementUndo: {
        buildingId: "building-1",
        previousPosition: { x: 0, y: 0, z: 0 },
        nextPosition: { x: 0.42, y: 0, z: 0 },
      },
    };

    const deleted = appReducer(state, {
      type: "building/delete",
      buildingId: "building-1",
    });

    expect(deleted.city.buildings.map((building) => building.id)).toEqual([
      "building-2",
    ]);
    expect(deleted.selectedBuildingId).toBe("building-2");
    expect(deleted.rewards).toHaveLength(1);
    expect(deleted.lastPlacementUndo).toBeNull();
  });

  it("commits a snapped placement and stores one undo step", () => {
    const state = {
      ...seedState,
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
      selectedBuildingId: "building-1",
      lastPlacementUndo: null,
    };

    const committed = appReducer(state, {
      type: "building/commit-placement",
      buildingId: "building-1",
      position: { x: BUILDING_PLACEMENT_GRID_STEP * 1.55, y: 0, z: 0 },
    });

    expect(committed.city.buildings[0].position.x).toBe(
      BUILDING_PLACEMENT_GRID_STEP * 2,
    );
    expect(committed.lastPlacementUndo).toEqual({
      buildingId: "building-1",
      previousPosition: { x: 0, y: 0, z: 0 },
      nextPosition: {
        x: BUILDING_PLACEMENT_GRID_STEP * 2,
        y: 0,
        z: 0,
      },
    });
  });

  it("undoes the previous committed placement", () => {
    const state = {
      ...seedState,
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 1.26, y: 0, z: 0 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
      selectedBuildingId: "building-1",
      lastPlacementUndo: {
        buildingId: "building-1",
        previousPosition: { x: 0, y: 0, z: 0 },
        nextPosition: { x: 1.26, y: 0, z: 0 },
      },
    };

    const undone = appReducer(state, { type: "building/undo-placement" });

    expect(undone.city.buildings[0].position).toEqual({ x: 0, y: 0, z: 0 });
    expect(undone.selectedBuildingId).toBe("building-1");
    expect(undone.lastPlacementUndo).toBeNull();
  });

  it("uses the drag start position as the undo point when provided", () => {
    const state = {
      ...seedState,
      city: {
        nextSlotIndex: 1,
        lastUpgradeBuildingIds: [],
        buildings: [
          {
            id: "building-1",
            buildingKey: "study-book-house",
            category: "study" as const,
            level: 1 as const,
            position: { x: 0.73, y: 0, z: 0.18 },
            rotationY: 0,
            scale: 1,
            createdAt: "2026-07-02T09:00:00.000Z",
            sourceRewardIds: ["reward-1"],
          },
        ],
      },
      selectedBuildingId: "building-1",
      lastPlacementUndo: null,
    };

    const committed = appReducer(state, {
      type: "building/commit-placement",
      buildingId: "building-1",
      position: { x: 0.73, y: 0, z: 0.18 },
      previousPosition: { x: 0, y: 0, z: 0 },
    });
    const undone = appReducer(committed, { type: "building/undo-placement" });

    expect(undone.city.buildings[0].position).toEqual({ x: 0, y: 0, z: 0 });
  });
});

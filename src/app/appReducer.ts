import {
  autoPlaceBuilding,
  commitBuildingPlacement,
  deleteBuilding,
  moveBuilding,
  placeRewardBuilding,
  rotateBuilding,
  setBuildingPosition,
} from "../city/cityEngine";
import { normalizeAudioSettings } from "../audio/audioSettings";
import {
  mergeBuildingCandidate,
  runDailySettlement,
} from "../city/dailySettlement";
import { createRewardForCompletedSession } from "../rewards/rewardRules";
import { TASK_CATEGORY_LABELS } from "../tasks/taskTypes";
import {
  getSuggestedBreakKind,
  isCountUpSession,
  isFocusSession,
  normalizeTimerSettings,
  type TimerKind,
} from "../timer/timerEngine";
import type { AppAction, AppState } from "./appTypes";

function elapsedSeconds(fromIso: string | undefined, toIso: string | undefined) {
  if (!fromIso || !toIso) return null;

  const fromTime = Date.parse(fromIso);
  const toTime = Date.parse(toIso);
  if (!Number.isFinite(fromTime) || !Number.isFinite(toTime)) return null;

  return Math.max(0, Math.floor((toTime - fromTime) / 1000));
}

function focusedSecondsAfterDelta(
  session: AppState["sessions"][number],
  deltaSeconds: number,
) {
  if (isCountUpSession(session)) {
    return session.focusedSeconds + deltaSeconds;
  }

  return Math.min(session.plannedSeconds, session.focusedSeconds + deltaSeconds);
}

function completedBreakMessage(kind: TimerKind): string {
  if (kind === "long-break") {
    return "长休息完成，可以开始下一轮专注。";
  }
  return "短休息完成，可以开始下一轮专注。";
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "task/add":
      return {
        ...state,
        tasks: [...state.tasks, action.task],
        activeTaskId: action.task.id,
      };

    case "task/select":
      return { ...state, activeTaskId: action.taskId };

    case "task/delete": {
      const activeTaskSession = state.sessions.find(
        (session) =>
          session.taskId === action.taskId &&
          (session.status === "running" || session.status === "paused"),
      );

      if (activeTaskSession) return state;

      const nextTasks = state.tasks.filter((task) => task.id !== action.taskId);
      const activeSession = state.sessions.find(
        (session) => session.id === state.activeSessionId,
      );
      const removedActiveTask = state.activeTaskId === action.taskId;
      const removedRunningTask = activeSession?.taskId === action.taskId;

      return {
        ...state,
        tasks: nextTasks,
        activeTaskId: removedActiveTask
          ? nextTasks[0]?.id ?? null
          : state.activeTaskId,
        activeSessionId: removedRunningTask ? null : state.activeSessionId,
      };
    }

    case "session/start":
      return {
        ...state,
        sessions: [...state.sessions, action.session],
        activeSessionId: action.session.id,
        activeTaskId: action.session.taskId,
        pendingBreakKind: null,
        pendingReviewSessionId: null,
        lastRewardMessage: null,
      };

    case "session/tick":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === action.sessionId && session.status === "running"
            ? (() => {
                const elapsed = elapsedSeconds(
                  session.lastTickedAt ?? session.startedAt,
                  action.tickedAt,
                );
                const deltaSeconds = elapsed ?? action.seconds ?? 1;

                return {
                  ...session,
                  focusedSeconds: focusedSecondsAfterDelta(session, deltaSeconds),
                  lastTickedAt: action.tickedAt ?? session.lastTickedAt,
                };
              })()
            : session,
        ),
      };

    case "session/pause":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === action.sessionId && session.status === "running"
            ? (() => {
                const elapsed = elapsedSeconds(
                  session.lastTickedAt ?? session.startedAt,
                  action.pausedAt,
                );
                const focusedSeconds =
                  elapsed === null
                    ? session.focusedSeconds
                    : focusedSecondsAfterDelta(session, elapsed);

                return {
                  ...session,
                  focusedSeconds,
                  lastTickedAt: action.pausedAt ?? session.lastTickedAt,
                  status: "paused" as const,
                };
              })()
            : session,
        ),
      };

    case "session/resume":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === action.sessionId && session.status === "paused"
            ? {
                ...session,
                lastTickedAt: action.resumedAt ?? session.lastTickedAt,
                status: "running" as const,
              }
            : session,
        ),
      };

    case "session/complete": {
      const completedSessions = state.sessions.map((session) =>
        session.id === action.sessionId
          ? {
              ...session,
              focusedSeconds:
                isCountUpSession(session)
                  ? focusedSecondsAfterDelta(
                      session,
                      session.status === "running"
                        ? elapsedSeconds(session.lastTickedAt, action.completedAt) ??
                            0
                        : 0,
                    )
                  : session.plannedSeconds,
              lastTickedAt: action.completedAt,
              endedAt: action.completedAt,
              status: "completed" as const,
            }
          : session,
      );
      const completedSession = completedSessions.find(
        (session) => session.id === action.sessionId,
      );

      if (!completedSession) return state;

      if (!isFocusSession(completedSession)) {
        return {
          ...state,
          sessions: completedSessions,
          activeSessionId: null,
          pendingBreakKind: null,
          pendingReviewSessionId: null,
          lastRewardMessage: completedBreakMessage(completedSession.kind),
        };
      }

      const reward = createRewardForCompletedSession(
        completedSession,
        action.completedAt,
      );
      if (!reward) {
        return {
          ...state,
          sessions: completedSessions,
          activeSessionId: null,
          pendingBreakKind: null,
          pendingReviewSessionId: completedSession.id,
          lastRewardMessage: "沉浸记录已保存，满 30 分钟才会生成建筑。",
        };
      }

      const city = placeRewardBuilding(state.city, reward);
      const latestBuilding = city.buildings.at(-1) ?? null;
      const categoryLabel = TASK_CATEGORY_LABELS[completedSession.category];
      const rewardMessage =
        completedSession.kind === "immersion"
          ? `完成 ${Math.round(
              completedSession.focusedSeconds / 60,
            )} 分钟完全沉浸，生成 Lv.${reward.buildingLevel ?? 1} ${categoryLabel}建筑。`
          : `完成 1 次${categoryLabel}专注，城市新增了一座建筑。`;

      return {
        ...state,
        sessions: completedSessions,
        rewards: [...state.rewards, reward],
        city,
        activeSessionId: null,
        pendingBreakKind:
          completedSession.kind === "focus"
            ? getSuggestedBreakKind(completedSessions, state.timerSettings)
            : null,
        pendingReviewSessionId: completedSession.id,
        selectedBuildingId: latestBuilding?.id ?? state.selectedBuildingId,
        lastRewardMessage: rewardMessage,
        tasks: state.tasks.map((task) =>
          task.id === completedSession.taskId
            ? {
                ...task,
                completedPomodoros: task.completedPomodoros + 1,
                status:
                  task.completedPomodoros + 1 >= task.plannedPomodoros
                    ? "done"
                    : task.status,
                updatedAt: action.completedAt,
              }
            : task,
        ),
      };
    }

    case "session/abandon":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === action.sessionId
            ? {
                ...session,
                endedAt: action.abandonedAt,
                status: "abandoned" as const,
              }
            : session,
        ),
        activeSessionId:
          state.activeSessionId === action.sessionId ? null : state.activeSessionId,
        pendingBreakKind: null,
        pendingReviewSessionId:
          state.pendingReviewSessionId === action.sessionId
            ? null
            : state.pendingReviewSessionId,
        lastRewardMessage: null,
      };

    case "timer/settings-update":
      return {
        ...state,
        timerSettings: normalizeTimerSettings({
          ...state.timerSettings,
          ...action.settings,
        }),
      };

    case "audio/settings-update":
      return {
        ...state,
        audioSettings: normalizeAudioSettings({
          ...state.audioSettings,
          ...action.settings,
        }),
      };

    case "session/review-submit":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === action.sessionId
            ? { ...session, review: action.review }
            : session,
        ),
        pendingReviewSessionId:
          state.pendingReviewSessionId === action.sessionId
            ? null
            : state.pendingReviewSessionId,
        pendingBreakKind:
          action.review.nextAction === "break" ? state.pendingBreakKind : null,
      };

    case "reward/claim":
      return {
        ...state,
        rewards: state.rewards.map((reward) =>
          reward.id === action.rewardId ? { ...reward, claimed: true } : reward,
        ),
      };

    case "settlement/run": {
      const result = runDailySettlement(state.city, action.settledAt);
      const selectedStillExists = result.city.buildings.some(
        (building) =>
          building.id === state.selectedBuildingId &&
          !building.mergedIntoBuildingId,
      );

      return {
        ...state,
        city: result.city,
        selectedBuildingId: selectedStillExists
          ? state.selectedBuildingId
          : result.city.lastUpgradeBuildingIds[0] ??
            result.city.buildings.find((building) => !building.mergedIntoBuildingId)
              ?.id ??
            null,
        settlementSummaries: result.report.summaryLines,
        lastSettlementReport: result.report,
      };
    }

    case "settlement/merge-candidate": {
      const result = mergeBuildingCandidate(
        state.city,
        action.sourceBuildingIds,
        action.mergedAt,
      );
      const upgradedBuilding = result.report.upgradedBuildings[0] ?? null;

      return {
        ...state,
        city: result.city,
        selectedBuildingId: upgradedBuilding?.id ?? state.selectedBuildingId,
        settlementSummaries: result.report.summaryLines,
        lastSettlementReport: result.report,
      };
    }

    case "building/select":
      return {
        ...state,
        selectedBuildingId: action.buildingId,
      };

    case "building/move":
      return {
        ...state,
        city: moveBuilding(state.city, action.buildingId, action.delta),
        selectedBuildingId: action.buildingId,
      };

    case "building/set-position":
      return {
        ...state,
        city: setBuildingPosition(
          state.city,
          action.buildingId,
          action.position,
        ),
        selectedBuildingId: action.buildingId,
      };

    case "building/commit-placement": {
      const previousBuilding = state.city.buildings.find(
        (building) => building.id === action.buildingId,
      );
      if (!previousBuilding) return state;

      const city = commitBuildingPlacement(
        state.city,
        action.buildingId,
        action.position,
      );
      const nextBuilding = city.buildings.find(
        (building) => building.id === action.buildingId,
      );
      if (!nextBuilding) return state;

      return {
        ...state,
        city,
        selectedBuildingId: action.buildingId,
        lastPlacementUndo: {
          buildingId: action.buildingId,
          previousPosition: action.previousPosition ?? previousBuilding.position,
          nextPosition: nextBuilding.position,
        },
      };
    }

    case "building/undo-placement": {
      const undo = state.lastPlacementUndo;
      if (!undo) return state;

      return {
        ...state,
        city: setBuildingPosition(
          state.city,
          undo.buildingId,
          undo.previousPosition,
        ),
        selectedBuildingId: undo.buildingId,
        lastPlacementUndo: null,
      };
    }

    case "building/rotate":
      return {
        ...state,
        city: rotateBuilding(state.city, action.buildingId, action.radians),
        selectedBuildingId: action.buildingId,
      };

    case "building/auto-place":
      return {
        ...state,
        city: autoPlaceBuilding(state.city, action.buildingId),
        selectedBuildingId: action.buildingId,
      };

    case "building/delete": {
      const city = deleteBuilding(state.city, action.buildingId, action.mode);
      const selectedBuildingStillVisible = city.buildings.some(
        (building) =>
          building.id === state.selectedBuildingId &&
          !building.mergedIntoBuildingId,
      );
      const selectedBuildingId =
        !selectedBuildingStillVisible
          ? city.buildings.find((building) => !building.mergedIntoBuildingId)?.id ??
            null
          : state.selectedBuildingId;
      const lastPlacementUndo =
        state.lastPlacementUndo &&
        !city.buildings.some(
          (building) => building.id === state.lastPlacementUndo?.buildingId,
        )
          ? null
          : state.lastPlacementUndo;

      return {
        ...state,
        city,
        selectedBuildingId,
        lastPlacementUndo,
      };
    }

    case "state/replace":
      return action.state;
  }
}

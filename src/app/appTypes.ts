import type { BuildingInstance, CityState } from "../city/cityTypes";
import type { AudioSettings } from "../audio/audioSettings";
import type { DeleteBuildingMode } from "../city/cityEngine";
import type { SettlementReport } from "../city/dailySettlement";
import type { RewardToken } from "../rewards/rewardRules";
import type { Task } from "../tasks/taskTypes";
import type {
  BreakTimerKind,
  FocusSession,
  SessionReview,
  TimerMode,
  TimerSettings,
} from "../timer/timerEngine";

export type PlacementUndo = {
  buildingId: string;
  previousPosition: BuildingInstance["position"];
  nextPosition: BuildingInstance["position"];
};

export type AppState = {
  tasks: Task[];
  sessions: FocusSession[];
  rewards: RewardToken[];
  city: CityState;
  activeTaskId: string | null;
  activeSessionId: string | null;
  selectedBuildingId: string | null;
  timerMode: TimerMode;
  timerSettings: TimerSettings;
  audioSettings: AudioSettings;
  pendingBreakKind: BreakTimerKind | null;
  pendingReviewSessionId: string | null;
  settlementSummaries: string[];
  lastSettlementReport: SettlementReport | null;
  lastRewardMessage: string | null;
  lastPlacementUndo: PlacementUndo | null;
};

export type AppAction =
  | { type: "task/add"; task: Task }
  | { type: "task/select"; taskId: string }
  | { type: "task/delete"; taskId: string }
  | { type: "session/start"; session: FocusSession }
  | {
      type: "session/tick";
      sessionId: string;
      seconds?: number;
      tickedAt?: string;
    }
  | { type: "session/pause"; sessionId: string; pausedAt?: string }
  | { type: "session/resume"; sessionId: string; resumedAt?: string }
  | { type: "session/complete"; sessionId: string; completedAt: string }
  | { type: "session/abandon"; sessionId: string; abandonedAt: string }
  | {
      type: "timer/settings-update";
      settings: Partial<TimerSettings>;
    }
  | {
      type: "audio/settings-update";
      settings: Partial<AudioSettings>;
    }
  | {
      type: "session/review-submit";
      sessionId: string;
      review: SessionReview;
    }
  | { type: "reward/claim"; rewardId: string }
  | { type: "settlement/run"; settledAt: string }
  | {
      type: "settlement/merge-candidate";
      sourceBuildingIds: string[];
      mergedAt: string;
    }
  | { type: "building/select"; buildingId: string }
  | { type: "building/move"; buildingId: string; delta: { x: number; z: number } }
  | {
      type: "building/set-position";
      buildingId: string;
      position: BuildingInstance["position"];
    }
  | {
      type: "building/commit-placement";
      buildingId: string;
      position: BuildingInstance["position"];
      previousPosition?: BuildingInstance["position"];
    }
  | { type: "building/undo-placement" }
  | { type: "building/rotate"; buildingId: string; radians: number }
  | { type: "building/auto-place"; buildingId: string }
  | {
      type: "building/delete";
      buildingId: string;
      mode?: DeleteBuildingMode;
    }
  | { type: "state/replace"; state: AppState };

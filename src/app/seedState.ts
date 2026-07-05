import { EMPTY_CITY_STATE } from "../city/cityTypes";
import { DEFAULT_AUDIO_SETTINGS } from "../audio/audioSettings";
import { DEFAULT_TIMER_SETTINGS } from "../timer/timerEngine";
import type { AppState } from "./appTypes";

export const seedState: AppState = {
  tasks: [],
  sessions: [],
  rewards: [],
  city: EMPTY_CITY_STATE,
  activeTaskId: null,
  activeSessionId: null,
  selectedBuildingId: null,
  timerMode: "pomodoro",
  timerSettings: DEFAULT_TIMER_SETTINGS,
  audioSettings: DEFAULT_AUDIO_SETTINGS,
  pendingBreakKind: null,
  pendingReviewSessionId: null,
  settlementSummaries: [],
  lastSettlementReport: null,
  lastRewardMessage: null,
  lastPlacementUndo: null,
};

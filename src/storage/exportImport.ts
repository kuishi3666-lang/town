import type { AppState } from "../app/appTypes";
import { normalizeAudioSettings } from "../audio/audioSettings";
import type { CityState } from "../city/cityTypes";
import {
  normalizeTimerSettings,
  type FocusSession,
} from "../timer/timerEngine";

const APP_NAME = "叠城番茄钟";

export type ExportPayload = {
  version: 1;
  exportedAt: string;
  appName: typeof APP_NAME;
  state: AppState;
};

type PartialAppState = Partial<AppState> & {
  city?: Partial<CityState>;
  sessions?: Array<Partial<FocusSession>>;
};

function normalizeCityState(city: Partial<CityState> | undefined): CityState {
  const buildings = city?.buildings ?? [];

  return {
    buildings,
    nextSlotIndex: city?.nextSlotIndex ?? buildings.length,
    lastUpgradeBuildingIds: city?.lastUpgradeBuildingIds ?? [],
  };
}

export function normalizeAppState(state: PartialAppState): AppState {
  return {
    tasks: state.tasks ?? [],
    sessions: (state.sessions ?? []).map((session) => ({
      ...session,
      kind: session.kind ?? "focus",
    })) as FocusSession[],
    rewards: state.rewards ?? [],
    city: normalizeCityState(state.city),
    activeTaskId: state.activeTaskId ?? null,
    activeSessionId: state.activeSessionId ?? null,
    selectedBuildingId: state.selectedBuildingId ?? null,
    timerMode: state.timerMode ?? "pomodoro",
    timerSettings: normalizeTimerSettings(state.timerSettings),
    audioSettings: normalizeAudioSettings(state.audioSettings),
    pendingBreakKind: state.pendingBreakKind ?? null,
    pendingReviewSessionId: state.pendingReviewSessionId ?? null,
    settlementSummaries: state.settlementSummaries ?? [],
    lastSettlementReport: state.lastSettlementReport ?? null,
    lastRewardMessage: state.lastRewardMessage ?? null,
    lastPlacementUndo: state.lastPlacementUndo ?? null,
  };
}

export function createExportPayload(state: AppState): ExportPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    appName: APP_NAME,
    state,
  };
}

export function serializeExportPayload(state: AppState): string {
  return JSON.stringify(createExportPayload(state), null, 2);
}

export function parseImportedState(text: string): AppState {
  const parsed = JSON.parse(text) as Partial<ExportPayload>;
  if (parsed.version !== 1 || parsed.appName !== APP_NAME || !parsed.state) {
    throw new Error("导入文件格式不正确。");
  }

  if (!Array.isArray(parsed.state.tasks) || !parsed.state.city) {
    throw new Error("导入文件缺少必要数据。");
  }

  return normalizeAppState(parsed.state);
}

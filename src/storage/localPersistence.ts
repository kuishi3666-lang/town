import type { AppState } from "../app/appTypes";
import { normalizeAppState } from "./exportImport";

const STORAGE_KEY = "town-pomodoro-state-v1";

export function loadAppState(): AppState | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  return normalizeAppState(JSON.parse(raw) as Partial<AppState>);
}

export function saveAppState(state: AppState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearAppState() {
  window.localStorage.removeItem(STORAGE_KEY);
}

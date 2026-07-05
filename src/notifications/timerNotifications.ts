import {
  isCountUpSession,
  remainingSeconds,
  type FocusSession,
} from "../timer/timerEngine";

export type TimerNotificationPermission =
  | NotificationPermission
  | "unsupported";

function formatSeconds(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(safeSeconds % 60)
    .toString()
    .padStart(2, "0");

  if (hours > 0) return `${hours}:${minutes}:${seconds}`;
  return `${minutes}:${seconds}`;
}

function sessionTitleLabel(session: FocusSession) {
  if (session.kind === "short-break") return "短休中";
  if (session.kind === "long-break") return "长休中";
  if (session.kind === "immersion") return "沉浸中";
  return "专注中";
}

export function formatTimerPageTitle(session: FocusSession | null): string {
  if (!session) return "叠城番茄钟";

  const seconds = isCountUpSession(session)
    ? session.focusedSeconds
    : remainingSeconds(session);

  return `${formatSeconds(seconds)} ${sessionTitleLabel(session)} · 叠城番茄钟`;
}

export function readNotificationPermission(): TimerNotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return window.Notification.permission;
}

export async function requestTimerNotificationPermission(): Promise<TimerNotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return window.Notification.requestPermission();
}

export function showTimerNotification(
  permission: TimerNotificationPermission,
  title: string,
  body: string,
) {
  if (
    permission !== "granted" ||
    typeof window === "undefined" ||
    !("Notification" in window)
  ) {
    return;
  }

  new window.Notification(title, {
    body,
    silent: true,
  });
}

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_TIMER_SETTINGS } from "../timer/timerEngine";
import { SettingsDrawer } from "./SettingsDrawer";

describe("SettingsDrawer", () => {
  it("opens settings as a topbar-bound drawer and closes it", () => {
    const onClose = vi.fn();
    const onUpdateTimerSettings = vi.fn();

    render(
      <SettingsDrawer
        open
        timerSettings={DEFAULT_TIMER_SETTINGS}
        audioSettings={{
          selectedTrackId: "ambient-1",
          volume: 0.42,
          musicEnabled: true,
          cueEnabled: true,
        }}
        defaultTimerSettings={DEFAULT_TIMER_SETTINGS}
        notificationPermission="unsupported"
        suggestedBreakKind="short-break"
        onClose={onClose}
        onUpdateTimerSettings={onUpdateTimerSettings}
        onUpdateAudioSettings={vi.fn()}
        onResetTimerSettings={vi.fn()}
        onRequestNotifications={vi.fn()}
      />,
    );

    expect(screen.getByRole("dialog", { name: "设置" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "设置" })).toBeTruthy();

    fireEvent.change(screen.getByLabelText("专注分钟"), {
      target: { value: "40" },
    });
    fireEvent.click(screen.getByRole("button", { name: "关闭设置" }));

    expect(onUpdateTimerSettings).toHaveBeenCalledWith({
      focusMinutes: 40,
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not render when closed", () => {
    const { container } = render(
      <SettingsDrawer
        open={false}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        audioSettings={{
          selectedTrackId: "ambient-1",
          volume: 0.42,
          musicEnabled: true,
          cueEnabled: true,
        }}
        defaultTimerSettings={DEFAULT_TIMER_SETTINGS}
        notificationPermission="unsupported"
        suggestedBreakKind="short-break"
        onClose={vi.fn()}
        onUpdateTimerSettings={vi.fn()}
        onUpdateAudioSettings={vi.fn()}
        onResetTimerSettings={vi.fn()}
        onRequestNotifications={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });
});

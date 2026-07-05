import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_TIMER_SETTINGS } from "../timer/timerEngine";
import { SettingsPanel } from "./SettingsPanel";

describe("SettingsPanel", () => {
  it("updates timer settings, resets defaults, and requests notifications", () => {
    const onUpdateTimerSettings = vi.fn();
    const onResetTimerSettings = vi.fn();
    const onRequestNotifications = vi.fn();

    render(
      <SettingsPanel
        timerSettings={{
          focusMinutes: 35,
          shortBreakMinutes: 7,
          longBreakMinutes: 20,
          longBreakEvery: 3,
        }}
        audioSettings={{
          selectedTrackId: "ambient-1",
          volume: 0.42,
          musicEnabled: true,
          cueEnabled: true,
        }}
        defaultTimerSettings={DEFAULT_TIMER_SETTINGS}
        notificationPermission="default"
        suggestedBreakKind="long-break"
        onUpdateTimerSettings={onUpdateTimerSettings}
        onUpdateAudioSettings={vi.fn()}
        onResetTimerSettings={onResetTimerSettings}
        onRequestNotifications={onRequestNotifications}
      />,
    );

    expect(screen.getByRole("heading", { name: "设置" })).toBeTruthy();
    expect(screen.getByText("下一次建议")).toBeTruthy();
    expect(screen.getByText("长休息")).toBeTruthy();
    expect(screen.getByText("沉浸奖励")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("专注分钟"), {
      target: { value: "45" },
    });
    fireEvent.change(screen.getByLabelText("短休分钟"), {
      target: { value: "6" },
    });
    fireEvent.click(screen.getByRole("button", { name: "恢复默认" }));
    fireEvent.click(screen.getByRole("button", { name: "开启通知" }));

    expect(onUpdateTimerSettings).toHaveBeenNthCalledWith(1, {
      focusMinutes: 45,
    });
    expect(onUpdateTimerSettings).toHaveBeenNthCalledWith(2, {
      shortBreakMinutes: 6,
    });
    expect(onResetTimerSettings).toHaveBeenCalledTimes(1);
    expect(onRequestNotifications).toHaveBeenCalledTimes(1);
  });

  it("updates background music, volume, and cue settings", () => {
    const onUpdateAudioSettings = vi.fn();

    render(
      <SettingsPanel
        timerSettings={DEFAULT_TIMER_SETTINGS}
        audioSettings={{
          selectedTrackId: "ambient-1",
          volume: 0.42,
          musicEnabled: true,
          cueEnabled: true,
        }}
        defaultTimerSettings={DEFAULT_TIMER_SETTINGS}
        notificationPermission="denied"
        suggestedBreakKind="short-break"
        onUpdateTimerSettings={vi.fn()}
        onUpdateAudioSettings={onUpdateAudioSettings}
        onResetTimerSettings={vi.fn()}
        onRequestNotifications={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("背景音乐"), {
      target: { value: "ambient-4" },
    });
    fireEvent.change(screen.getByLabelText("音量"), {
      target: { value: "0.7" },
    });
    fireEvent.click(screen.getByLabelText("启用背景音乐"));
    fireEvent.click(screen.getByLabelText("启用提示音"));

    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(1, {
      selectedTrackId: "ambient-4",
    });
    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(2, {
      volume: 0.7,
    });
    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(3, {
      musicEnabled: false,
    });
    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(4, {
      cueEnabled: false,
    });
  });

});

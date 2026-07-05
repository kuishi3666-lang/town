import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "../tasks/taskTypes";
import { DEFAULT_TIMER_SETTINGS, type FocusSession } from "./timerEngine";
import { TimerPanel } from "./TimerPanel";

const task: Task = {
  id: "task-1",
  title: "复习数学",
  category: "study",
  plannedPomodoros: 2,
  completedPomodoros: 1,
  status: "active",
  createdAt: "2026-07-04T09:00:00.000Z",
  updatedAt: "2026-07-04T09:00:00.000Z",
};

const runningSession: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 300,
  startedAt: "2026-07-04T09:00:00.000Z",
  endedAt: null,
  status: "running",
};

describe("TimerPanel", () => {
  it("shows pause and abandon controls for a running session", () => {
    const onPause = vi.fn();
    const onAbandon = vi.fn();

    render(
      <TimerPanel
        activeTask={task}
        activeSession={runningSession}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={onPause}
        onResume={vi.fn()}
        onAbandon={onAbandon}
        onStartImmersion={vi.fn()}
        onStartBreak={vi.fn()}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "暂停" }));
    fireEvent.click(screen.getByRole("button", { name: "放弃本轮" }));

    expect(onPause).toHaveBeenCalledTimes(1);
    expect(onAbandon).toHaveBeenCalledTimes(1);
  });

  it("shows a resume control for a paused session", () => {
    const onResume = vi.fn();

    render(
      <TimerPanel
        activeTask={task}
        activeSession={{ ...runningSession, status: "paused" }}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={onResume}
        onAbandon={vi.fn()}
        onStartImmersion={vi.fn()}
        onStartBreak={vi.fn()}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "继续" }));

    expect(onResume).toHaveBeenCalledTimes(1);
  });

  it("starts short and long breaks while idle", () => {
    const onStartBreak = vi.fn();

    render(
      <TimerPanel
        activeTask={task}
        activeSession={null}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onAbandon={vi.fn()}
        onStartImmersion={vi.fn()}
        onStartBreak={onStartBreak}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "短休息" }));
    fireEvent.click(screen.getByRole("button", { name: "长休息" }));

    expect(onStartBreak).toHaveBeenNthCalledWith(1, "short-break");
    expect(onStartBreak).toHaveBeenNthCalledWith(2, "long-break");
  });

  it("shows custom idle focus duration and suggested break", () => {
    render(
      <TimerPanel
        activeTask={task}
        activeSession={null}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onAbandon={vi.fn()}
        onStartImmersion={vi.fn()}
        onStartBreak={vi.fn()}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={{
          focusMinutes: 35,
          shortBreakMinutes: 7,
          longBreakMinutes: 20,
          longBreakEvery: 4,
        }}
        onUpdateTimerSettings={vi.fn()}
        suggestedBreakKind="long-break"
      />,
    );

    expect(screen.getByText("35:00")).toBeTruthy();
    expect(screen.getByRole("button", { name: "建议长休息" })).toBeTruthy();
  });

  it("starts immersion mode while idle", () => {
    const onStartImmersion = vi.fn();

    render(
      <TimerPanel
        activeTask={task}
        activeSession={null}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onAbandon={vi.fn()}
        onStartImmersion={onStartImmersion}
        onStartBreak={vi.fn()}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "开始沉浸" }));

    expect(onStartImmersion).toHaveBeenCalledTimes(1);
  });

  it("shows elapsed time for an active immersion session", () => {
    render(
      <TimerPanel
        activeTask={task}
        activeSession={{
          ...runningSession,
          kind: "immersion",
          mode: "immersion",
          plannedSeconds: 0,
          focusedSeconds: 3661,
        }}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onAbandon={vi.fn()}
        onStartImmersion={vi.fn()}
        onStartBreak={vi.fn()}
        pendingBreakKind={null}
        notificationPermission="unsupported"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    expect(screen.getAllByText("1:01:01").length).toBeGreaterThan(0);
    expect(screen.getByText("正在完全沉浸")).toBeTruthy();
  });

  it("prompts the recommended break after focus completion", () => {
    const onStartBreak = vi.fn();

    render(
      <TimerPanel
        activeTask={task}
        activeSession={null}
        timerMode="pomodoro"
        onStart={vi.fn()}
        onTick={vi.fn()}
        onComplete={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onAbandon={vi.fn()}
        onStartImmersion={vi.fn()}
        onStartBreak={onStartBreak}
        pendingBreakKind="long-break"
        notificationPermission="default"
        onRequestNotifications={vi.fn()}
        timerSettings={DEFAULT_TIMER_SETTINGS}
        onUpdateTimerSettings={vi.fn()}
      />,
    );

    expect(screen.getByText("建议开始长休息")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "开始长休息" }));

    expect(onStartBreak).toHaveBeenCalledWith("long-break");
  });

});

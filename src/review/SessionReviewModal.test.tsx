import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { FocusSession } from "../timer/timerEngine";
import { SessionReviewModal } from "./SessionReviewModal";

const completedSession: FocusSession = {
  id: "session-1",
  taskId: "task-1",
  category: "study",
  kind: "focus",
  mode: "pomodoro",
  plannedSeconds: 1500,
  focusedSeconds: 1500,
  startedAt: "2026-07-05T09:00:00.000Z",
  endedAt: "2026-07-05T09:25:00.000Z",
  status: "completed",
};

describe("SessionReviewModal", () => {
  it("submits rating, note, and break next action", () => {
    const onSubmit = vi.fn();

    render(
      <SessionReviewModal
        session={completedSession}
        taskTitle="复习数学"
        generatedBuildingLabel="学习 Lv.1 建筑"
        pendingBreakKind="short-break"
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "评分 5" }));
    fireEvent.change(screen.getByLabelText("本轮备注"), {
      target: { value: "完成了错题整理" },
    });
    fireEvent.click(screen.getByRole("button", { name: "开始短休息" }));

    expect(onSubmit).toHaveBeenCalledWith({
      rating: 5,
      note: "完成了错题整理",
      nextAction: "break",
    });
  });

  it("shows no-building copy and can finish the day", () => {
    const onSubmit = vi.fn();

    render(
      <SessionReviewModal
        session={{
          ...completedSession,
          kind: "immersion",
          mode: "immersion",
          plannedSeconds: 0,
          focusedSeconds: 900,
        }}
        taskTitle="自由阅读"
        generatedBuildingLabel={null}
        pendingBreakKind={null}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByText("本轮未生成建筑")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "结束今天" }));

    expect(onSubmit).toHaveBeenCalledWith({
      rating: 4,
      note: "",
      nextAction: "finish",
    });
  });
});

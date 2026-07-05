import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "./taskTypes";
import { TaskList } from "./TaskList";

const tasks: Task[] = [
  {
    id: "task-1",
    title: "复习数学",
    category: "study",
    plannedPomodoros: 2,
    completedPomodoros: 1,
    status: "active",
    createdAt: "2026-07-04T09:00:00.000Z",
    updatedAt: "2026-07-04T09:00:00.000Z",
  },
  {
    id: "task-2",
    title: "整理项目",
    category: "work",
    plannedPomodoros: 1,
    completedPomodoros: 0,
    status: "active",
    createdAt: "2026-07-04T10:00:00.000Z",
    updatedAt: "2026-07-04T10:00:00.000Z",
  },
];

describe("TaskList", () => {
  it("requires confirmation before deleting a task", () => {
    const onSelectTask = vi.fn();
    const onDeleteTask = vi.fn();

    render(
      <TaskList
        tasks={tasks}
        activeTaskId="task-1"
        onSelectTask={onSelectTask}
        onDeleteTask={onDeleteTask}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "删除任务：复习数学" }));

    expect(screen.getByText("确定删除“复习数学”？")).toBeTruthy();
    expect(onDeleteTask).not.toHaveBeenCalled();
    expect(onSelectTask).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "确认删除任务：复习数学" }),
    );

    expect(onDeleteTask).toHaveBeenCalledWith("task-1");
    expect(onSelectTask).not.toHaveBeenCalled();
  });

  it("cancels a pending delete confirmation", () => {
    const onSelectTask = vi.fn();
    const onDeleteTask = vi.fn();

    render(
      <TaskList
        tasks={tasks}
        activeTaskId="task-1"
        onSelectTask={onSelectTask}
        onDeleteTask={onDeleteTask}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "删除任务：复习数学" }));
    fireEvent.click(
      screen.getByRole("button", { name: "取消删除任务：复习数学" }),
    );

    expect(screen.queryByText("确定删除“复习数学”？")).toBeNull();
    expect(onDeleteTask).not.toHaveBeenCalled();
    expect(onSelectTask).not.toHaveBeenCalled();
  });

  it("does not allow deleting a locked task", () => {
    const onDeleteTask = vi.fn();

    render(
      <TaskList
        tasks={tasks}
        activeTaskId="task-1"
        lockedTaskIds={new Set(["task-1"])}
        onSelectTask={vi.fn()}
        onDeleteTask={onDeleteTask}
      />,
    );

    expect(screen.getByText("计时中不可删除")).toBeTruthy();
    expect(screen.queryByLabelText("删除任务：复习数学")).toBeNull();
  });
});

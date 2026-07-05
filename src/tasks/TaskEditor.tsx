import { useState } from "react";
import { Button } from "../ui/Button";
import {
  TASK_CATEGORY_LABELS,
  type Task,
  type TaskCategory,
} from "./taskTypes";

type TaskEditorProps = {
  onCreateTask: (task: Task) => void;
};

export function TaskEditor({ onCreateTask }: TaskEditorProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("study");
  const [plannedPomodoros, setPlannedPomodoros] = useState(1);

  function submitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const now = new Date().toISOString();
    onCreateTask({
      id: crypto.randomUUID(),
      title: trimmedTitle,
      category,
      plannedPomodoros,
      completedPomodoros: 0,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });
    setTitle("");
    setPlannedPomodoros(1);
  }

  return (
    <form className="task-editor" onSubmit={submitTask}>
      <label>
        <span>任务名称</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="例如：复习高数第二章"
        />
      </label>
      <label>
        <span>任务分类</span>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as TaskCategory)}
        >
          {Object.entries(TASK_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>预计番茄数</span>
        <input
          type="number"
          min={1}
          max={12}
          value={plannedPomodoros}
          onChange={(event) =>
            setPlannedPomodoros(Math.max(1, Number(event.target.value)))
          }
        />
      </label>
      <Button type="submit" variant="primary">
        添加任务
      </Button>
    </form>
  );
}

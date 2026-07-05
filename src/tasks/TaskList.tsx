import { useState } from "react";
import { Trash2 } from "lucide-react";
import { TASK_CATEGORY_LABELS, type Task } from "./taskTypes";

type TaskListProps = {
  tasks: Task[];
  activeTaskId: string | null;
  lockedTaskIds?: Set<string>;
  onSelectTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
};

export function TaskList({
  tasks,
  activeTaskId,
  lockedTaskIds = new Set<string>(),
  onSelectTask,
  onDeleteTask,
}: TaskListProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return (
      <p className="muted">
        还没有任务。先添加一个任务开始建设城市。
      </p>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => {
        const isPendingDelete = pendingDeleteId === task.id;
        const isLocked = lockedTaskIds.has(task.id);

        return (
          <article
            key={task.id}
            className={`task-card ${task.id === activeTaskId ? "is-active" : ""}`}
          >
            <button
              type="button"
              className="task-card-main"
              onClick={() => onSelectTask(task.id)}
            >
              <strong>{task.title}</strong>
              <span>{TASK_CATEGORY_LABELS[task.category]}</span>
              <small>
                {task.completedPomodoros}/{task.plannedPomodoros} 轮
              </small>
            </button>
            {isLocked ? (
              <span className="task-delete-locked">计时中不可删除</span>
            ) : isPendingDelete ? (
              <div className="task-delete-confirm">
                <span>确定删除“{task.title}”？</span>
                <div className="task-delete-confirm-actions">
                  <button
                    type="button"
                    aria-label={`确认删除任务：${task.title}`}
                    onClick={() => {
                      onDeleteTask(task.id);
                      setPendingDeleteId(null);
                    }}
                  >
                    删除
                  </button>
                  <button
                    type="button"
                    aria-label={`取消删除任务：${task.title}`}
                    onClick={() => setPendingDeleteId(null)}
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="task-delete-button"
                aria-label={`删除任务：${task.title}`}
                title="删除任务"
                onClick={() => setPendingDeleteId(task.id)}
              >
                <Trash2 size={16} />
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}

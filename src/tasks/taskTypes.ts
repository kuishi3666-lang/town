export type TaskCategory =
  | "study"
  | "work"
  | "exercise"
  | "reading"
  | "rest"
  | "custom";

export type TaskStatus = "active" | "done" | "archived";

export type Task = {
  id: string;
  title: string;
  category: TaskCategory;
  plannedPomodoros: number;
  completedPomodoros: number;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  study: "学习",
  work: "工作",
  exercise: "运动",
  reading: "阅读",
  rest: "休息",
  custom: "自定义",
};

import type { RewardToken } from "../rewards/rewardRules";
import {
  TASK_CATEGORY_LABELS,
  type Task,
  type TaskCategory,
  type TaskStatus,
} from "../tasks/taskTypes";
import {
  getLocalDateKey,
  isFocusSession,
  type FocusSession,
} from "../timer/timerEngine";

export type FocusReviewSummary = {
  focusCount: number;
  focusMinutes: number;
  rewardCount: number;
  breakCount: number;
};

export type FocusReviewCategoryShare = {
  category: TaskCategory;
  categoryLabel: string;
  minutes: number;
  ratio: number;
};

export type FocusReviewDay = {
  dateKey: string;
  focusCount: number;
  focusMinutes: number;
  breakMinutes: number;
  totalMinutes: number;
  categoryShares: FocusReviewCategoryShare[];
};

export type FocusTaskReview = {
  taskId: string;
  title: string;
  category: TaskCategory;
  categoryLabel: string;
  status: TaskStatus;
  plannedPomodoros: number;
  completedPomodoros: number;
  focusCount: number;
  focusMinutes: number;
  rewardCount: number;
  progressText: string;
  lastCompletedAt: string | null;
};

export type RecentFocusSessionReview = {
  sessionId: string;
  taskId: string;
  taskTitle: string;
  category: TaskCategory;
  categoryLabel: string;
  focusMinutes: number;
  endedAt: string;
  generatedBuilding: boolean;
  reviewRating?: number;
  reviewNote?: string;
};

export type FocusReviewInsights = {
  reviewedFocusCount: number;
  reviewCompletionRatio: number;
  averageReviewRating: number | null;
  bestFocusDay: FocusReviewDay | null;
  topCategory: FocusReviewCategoryShare | null;
  longestFocusMinutes: number;
};

export type FocusReview = {
  today: FocusReviewSummary;
  week: FocusReviewSummary;
  dailySeries: FocusReviewDay[];
  weeklyCategoryShares: FocusReviewCategoryShare[];
  insights: FocusReviewInsights;
  taskReviews: FocusTaskReview[];
  recentFocusSessions: RecentFocusSessionReview[];
};

type BuildFocusReviewInput = {
  tasks: Task[];
  sessions: FocusSession[];
  rewards: RewardToken[];
  now?: Date;
};

const CATEGORY_ORDER: TaskCategory[] = [
  "study",
  "work",
  "exercise",
  "reading",
  "rest",
  "custom",
];

function minutesFromSeconds(seconds: number) {
  return Math.round(seconds / 60);
}

function emptyCategorySeconds() {
  return CATEGORY_ORDER.reduce(
    (accumulator, category) => ({
      ...accumulator,
      [category]: 0,
    }),
    {} as Record<TaskCategory, number>,
  );
}

function buildCategoryShares(
  categorySeconds: Record<TaskCategory, number>,
  totalMinutes: number,
): FocusReviewCategoryShare[] {
  return CATEGORY_ORDER.map((category) => {
    const minutes = minutesFromSeconds(categorySeconds[category]);

    return {
      category,
      categoryLabel: TASK_CATEGORY_LABELS[category],
      minutes,
      ratio: totalMinutes > 0 ? minutes / totalMinutes : 0,
    };
  }).filter((share) => share.minutes > 0);
}

function dayKeysEndingAt(now: Date, days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (days - 1 - index));
    return getLocalDateKey(date);
  });
}

function summarizeSessions(
  focusSessions: FocusSession[],
  breakSessions: FocusSession[],
  rewardsBySessionId: Map<string, RewardToken>,
  dateKeys: Set<string>,
): FocusReviewSummary {
  const scopedFocusSessions = focusSessions.filter(
    (session) => session.endedAt && dateKeys.has(getLocalDateKey(new Date(session.endedAt))),
  );
  const breakCount = breakSessions.filter(
    (session) => session.endedAt && dateKeys.has(getLocalDateKey(new Date(session.endedAt))),
  ).length;

  return {
    focusCount: scopedFocusSessions.length,
    focusMinutes: minutesFromSeconds(
      scopedFocusSessions.reduce(
        (sum, session) => sum + session.focusedSeconds,
        0,
      ),
    ),
    rewardCount: scopedFocusSessions.filter((session) =>
      rewardsBySessionId.has(session.id),
    ).length,
    breakCount,
  };
}

function sessionEndedInDateKeys(session: FocusSession, dateKeys: Set<string>) {
  return Boolean(
    session.endedAt && dateKeys.has(getLocalDateKey(new Date(session.endedAt))),
  );
}

function buildScopedCategoryShares(
  focusSessions: FocusSession[],
  breakSessions: FocusSession[],
  dateKeys: Set<string>,
): FocusReviewCategoryShare[] {
  const categorySeconds = emptyCategorySeconds();

  focusSessions
    .filter((session) => sessionEndedInDateKeys(session, dateKeys))
    .forEach((session) => {
      categorySeconds[session.category] += session.focusedSeconds;
    });
  breakSessions
    .filter((session) => sessionEndedInDateKeys(session, dateKeys))
    .forEach((session) => {
      categorySeconds.rest += session.focusedSeconds;
    });

  const totalMinutes = minutesFromSeconds(
    Object.values(categorySeconds).reduce((sum, seconds) => sum + seconds, 0),
  );

  return buildCategoryShares(categorySeconds, totalMinutes).sort(
    (a, b) => b.minutes - a.minutes,
  );
}

export function buildFocusReview({
  tasks,
  sessions,
  rewards,
  now = new Date(),
}: BuildFocusReviewInput): FocusReview {
  const taskById = new Map(tasks.map((task) => [task.id, task]));
  const rewardsBySessionId = new Map(
    rewards.map((reward) => [reward.sessionId, reward]),
  );
  const completedFocusSessions = sessions
    .filter(
      (session) =>
        isFocusSession(session) && session.status === "completed" && session.endedAt,
    )
    .sort((a, b) => (b.endedAt ?? "").localeCompare(a.endedAt ?? ""));
  const completedBreakSessions = sessions.filter(
    (session) =>
      !isFocusSession(session) && session.status === "completed" && session.endedAt,
  );
  const todayKey = getLocalDateKey(now);
  const weekKeys = dayKeysEndingAt(now, 7);
  const weekKeySet = new Set(weekKeys);
  const weekFocusSessions = completedFocusSessions.filter((session) =>
    sessionEndedInDateKeys(session, weekKeySet),
  );
  const reviewedWeekFocusSessions = weekFocusSessions.filter(
    (session) => session.review,
  );

  const dailySeries = weekKeys.map((dateKey) => {
    const dayFocusSessions = completedFocusSessions.filter(
      (session) =>
        session.endedAt && getLocalDateKey(new Date(session.endedAt)) === dateKey,
    );
    const dayBreakSessions = completedBreakSessions.filter(
      (session) =>
        session.endedAt && getLocalDateKey(new Date(session.endedAt)) === dateKey,
    );
    const categorySeconds = emptyCategorySeconds();
    dayFocusSessions.forEach((session) => {
      categorySeconds[session.category] += session.focusedSeconds;
    });
    dayBreakSessions.forEach((session) => {
      categorySeconds.rest += session.focusedSeconds;
    });
    const focusSeconds = dayFocusSessions.reduce(
      (sum, session) => sum + session.focusedSeconds,
      0,
    );
    const breakSeconds = dayBreakSessions.reduce(
      (sum, session) => sum + session.focusedSeconds,
      0,
    );
    const focusMinutes = minutesFromSeconds(focusSeconds);
    const breakMinutes = minutesFromSeconds(breakSeconds);
    const totalMinutes = focusMinutes + breakMinutes;

    return {
      dateKey,
      focusCount: dayFocusSessions.length,
      focusMinutes,
      breakMinutes,
      totalMinutes,
      categoryShares: buildCategoryShares(categorySeconds, totalMinutes),
    };
  });
  const weeklyCategoryShares = buildScopedCategoryShares(
    completedFocusSessions,
    completedBreakSessions,
    weekKeySet,
  );
  const bestFocusDay = dailySeries.reduce<FocusReviewDay | null>((best, day) => {
    if (day.focusMinutes <= 0) return best;
    if (!best) return day;
    if (day.focusMinutes > best.focusMinutes) return day;
    if (day.focusMinutes === best.focusMinutes && day.dateKey > best.dateKey) {
      return day;
    }
    return best;
  }, null);
  const averageReviewRating =
    reviewedWeekFocusSessions.length > 0
      ? Math.round(
          (reviewedWeekFocusSessions.reduce(
            (sum, session) => sum + (session.review?.rating ?? 0),
            0,
          ) /
            reviewedWeekFocusSessions.length) *
            10,
        ) / 10
      : null;
  const longestFocusMinutes = minutesFromSeconds(
    weekFocusSessions.reduce(
      (longest, session) => Math.max(longest, session.focusedSeconds),
      0,
    ),
  );

  const taskReviews = tasks
    .map((task) => {
      const taskFocusSessions = completedFocusSessions.filter(
        (session) => session.taskId === task.id,
      );
      const lastCompletedAt = taskFocusSessions[0]?.endedAt ?? null;

      return {
        taskId: task.id,
        title: task.title,
        category: task.category,
        categoryLabel: TASK_CATEGORY_LABELS[task.category],
        status: task.status,
        plannedPomodoros: task.plannedPomodoros,
        completedPomodoros: task.completedPomodoros,
        focusCount: taskFocusSessions.length,
        focusMinutes: minutesFromSeconds(
          taskFocusSessions.reduce(
            (sum, session) => sum + session.focusedSeconds,
            0,
          ),
        ),
        rewardCount: taskFocusSessions.filter((session) =>
          rewardsBySessionId.has(session.id),
        ).length,
        progressText: `${task.completedPomodoros}/${task.plannedPomodoros} 轮`,
        lastCompletedAt,
      };
    })
    .filter((review) => review.focusCount > 0 || review.completedPomodoros > 0)
    .sort((a, b) => {
      if (a.lastCompletedAt && b.lastCompletedAt) {
        return b.lastCompletedAt.localeCompare(a.lastCompletedAt);
      }
      if (a.lastCompletedAt) return -1;
      if (b.lastCompletedAt) return 1;
      return b.focusCount - a.focusCount;
    });

  const recentFocusSessions = completedFocusSessions.slice(0, 6).map((session) => {
    const task = taskById.get(session.taskId);

    return {
      sessionId: session.id,
      taskId: session.taskId,
      taskTitle: task?.title ?? "已删除任务",
      category: session.category,
      categoryLabel: TASK_CATEGORY_LABELS[session.category],
      focusMinutes: minutesFromSeconds(session.focusedSeconds),
      endedAt: session.endedAt ?? session.startedAt,
      generatedBuilding: rewardsBySessionId.has(session.id),
      reviewRating: session.review?.rating,
      reviewNote: session.review?.note,
    };
  });

  return {
    today: summarizeSessions(
      completedFocusSessions,
      completedBreakSessions,
      rewardsBySessionId,
      new Set([todayKey]),
    ),
    week: summarizeSessions(
      completedFocusSessions,
      completedBreakSessions,
      rewardsBySessionId,
      weekKeySet,
    ),
    dailySeries,
    weeklyCategoryShares,
    insights: {
      reviewedFocusCount: reviewedWeekFocusSessions.length,
      reviewCompletionRatio:
        weekFocusSessions.length > 0
          ? reviewedWeekFocusSessions.length / weekFocusSessions.length
          : 0,
      averageReviewRating,
      bestFocusDay,
      topCategory: weeklyCategoryShares[0] ?? null,
      longestFocusMinutes,
    },
    taskReviews,
    recentFocusSessions,
  };
}

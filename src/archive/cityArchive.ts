import type { BuildingInstance, BuildingLevel } from "../city/cityTypes";
import type { RewardToken } from "../rewards/rewardRules";
import {
  TASK_CATEGORY_LABELS,
  type Task,
  type TaskCategory,
} from "../tasks/taskTypes";
import {
  getLocalDateKey,
  isFocusSession,
  type FocusSession,
} from "../timer/timerEngine";

export type CityArchiveSummary = {
  totalFocusCount: number;
  totalFocusMinutes: number;
  totalBreakMinutes: number;
  activeDayCount: number;
  visibleBuildingCount: number;
  completedTaskCount: number;
  rewardCount: number;
};

export type CityArchiveCatalogEntry = {
  id: string;
  category: TaskCategory;
  level: BuildingLevel;
  label: string;
  count: number;
  sourceFocusCount: number;
  latestCreatedAt: string | null;
};

export type CityArchiveCategoryShare = {
  category: TaskCategory;
  categoryLabel: string;
  minutes: number;
  ratio: number;
};

export type CityArchive = {
  summary: CityArchiveSummary;
  buildingCatalog: CityArchiveCatalogEntry[];
  topCategories: CityArchiveCategoryShare[];
};

type BuildCityArchiveInput = {
  tasks: Task[];
  sessions: FocusSession[];
  rewards: RewardToken[];
  buildings: BuildingInstance[];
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

export function buildCityArchive({
  tasks,
  sessions,
  rewards,
  buildings,
}: BuildCityArchiveInput): CityArchive {
  const completedFocusSessions = sessions.filter(
    (session) =>
      isFocusSession(session) && session.status === "completed" && session.endedAt,
  );
  const completedBreakSessions = sessions.filter(
    (session) =>
      !isFocusSession(session) &&
      session.status === "completed" &&
      session.endedAt,
  );
  const visibleBuildings = buildings.filter(
    (building) => !building.mergedIntoBuildingId,
  );
  const activeDayKeys = new Set(
    completedFocusSessions.flatMap((session) =>
      session.endedAt ? [getLocalDateKey(new Date(session.endedAt))] : [],
    ),
  );
  const categorySeconds = emptyCategorySeconds();

  completedFocusSessions.forEach((session) => {
    categorySeconds[session.category] += session.focusedSeconds;
  });

  const totalFocusSeconds = completedFocusSessions.reduce(
    (sum, session) => sum + session.focusedSeconds,
    0,
  );
  const topCategories = CATEGORY_ORDER.map((category) => {
    const minutes = minutesFromSeconds(categorySeconds[category]);

    return {
      category,
      categoryLabel: TASK_CATEGORY_LABELS[category],
      minutes,
      ratio: totalFocusSeconds > 0 ? categorySeconds[category] / totalFocusSeconds : 0,
    };
  })
    .filter((share) => share.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  const catalogByKey = new Map<string, CityArchiveCatalogEntry>();
  visibleBuildings.forEach((building) => {
    const id = `${building.category}-${building.level}`;
    const current =
      catalogByKey.get(id) ??
      ({
        id,
        category: building.category,
        level: building.level,
        label: `${TASK_CATEGORY_LABELS[building.category]} Lv.${building.level}`,
        count: 0,
        sourceFocusCount: 0,
        latestCreatedAt: null,
      } satisfies CityArchiveCatalogEntry);

    current.count += 1;
    current.sourceFocusCount += building.sourceRewardIds.length;
    if (
      !current.latestCreatedAt ||
      building.createdAt.localeCompare(current.latestCreatedAt) > 0
    ) {
      current.latestCreatedAt = building.createdAt;
    }
    catalogByKey.set(id, current);
  });

  return {
    summary: {
      totalFocusCount: completedFocusSessions.length,
      totalFocusMinutes: minutesFromSeconds(totalFocusSeconds),
      totalBreakMinutes: minutesFromSeconds(
        completedBreakSessions.reduce(
          (sum, session) => sum + session.focusedSeconds,
          0,
        ),
      ),
      activeDayCount: activeDayKeys.size,
      visibleBuildingCount: visibleBuildings.length,
      completedTaskCount: tasks.filter((task) => task.status === "done").length,
      rewardCount: rewards.length,
    },
    buildingCatalog: Array.from(catalogByKey.values()).sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, "zh-Hans-CN");
    }),
    topCategories,
  };
}

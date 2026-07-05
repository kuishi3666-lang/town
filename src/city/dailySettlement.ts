import { TASK_CATEGORY_LABELS, type TaskCategory } from "../tasks/taskTypes";
import type { BuildingInstance, CityState } from "./cityTypes";

export type UnlockTier = "basic" | "district" | "landmark-ready";

export type CategoryProgress = {
  category: TaskCategory;
  label: string;
  totalBasicBuildings: number;
  availableForUpgrade: number;
  nextUpgradeIn: number;
  unlockedTier: UnlockTier;
  message: string;
};

export type SettlementReport = {
  settledAt: string;
  totalBuildings: number;
  baseBuildings: number;
  upgradedBuildings: BuildingInstance[];
  consumedBuildingIds: string[];
  categoryProgress: Record<TaskCategory, CategoryProgress>;
  summaryLines: string[];
};

export type SettlementResult = {
  city: CityState;
  report: SettlementReport;
  summaryLines: string[];
};

export type MergeCandidate = {
  id: string;
  category: TaskCategory;
  label: string;
  sourceBuildingIds: string[];
  upgradeBuildingKey: string;
};

const CATEGORIES: TaskCategory[] = [
  "study",
  "work",
  "exercise",
  "reading",
  "rest",
  "custom",
];

const DISTRICT_BUILDING_BY_CATEGORY: Record<TaskCategory, string> = {
  study: "study-academy-street",
  work: "workshop-district",
  exercise: "eco-park",
  reading: "culture-street",
  rest: "quiet-court",
  custom: "custom-district",
};

function emptyCategoryGroups() {
  return {
    study: [],
    work: [],
    exercise: [],
    reading: [],
    rest: [],
    custom: [],
  } as Record<TaskCategory, BuildingInstance[]>;
}

function sourceCenterPosition(sourceBuildings: BuildingInstance[]) {
  return {
    x:
      sourceBuildings.reduce((sum, building) => sum + building.position.x, 0) /
      sourceBuildings.length,
    y: 0,
    z:
      sourceBuildings.reduce((sum, building) => sum + building.position.z, 0) /
      sourceBuildings.length,
  };
}

function categoryProgress(
  category: TaskCategory,
  totalBasicBuildings: number,
  availableForUpgrade: number,
): CategoryProgress {
  const label = TASK_CATEGORY_LABELS[category];
  const nextUpgradeIn =
    availableForUpgrade % 3 === 0 ? 0 : 3 - (availableForUpgrade % 3);
  const unlockedTier: UnlockTier =
    totalBasicBuildings >= 9
      ? "landmark-ready"
      : totalBasicBuildings >= 3
        ? "district"
        : "basic";
  const message =
    unlockedTier === "landmark-ready"
      ? `${label}已接近地标方向`
      : unlockedTier === "district"
        ? `${label}已解锁二级方向`
        : `${label}还差 ${nextUpgradeIn || 3} 座可升级`;

  return {
    category,
    label,
    totalBasicBuildings,
    availableForUpgrade,
    nextUpgradeIn,
    unlockedTier,
    message,
  };
}

function buildProgress(
  allBaseByCategory: Record<TaskCategory, BuildingInstance[]>,
  availableByCategory: Record<TaskCategory, BuildingInstance[]>,
) {
  return CATEGORIES.reduce(
    (progress, category) => {
      progress[category] = categoryProgress(
        category,
        allBaseByCategory[category].length,
        availableByCategory[category].length,
      );
      return progress;
    },
    {} as Record<TaskCategory, CategoryProgress>,
  );
}

function collectBaseGroups(buildings: BuildingInstance[]) {
  const allBaseByCategory = emptyCategoryGroups();
  const availableByCategory = emptyCategoryGroups();

  buildings.forEach((building) => {
    if (building.level !== 1) return;
    allBaseByCategory[building.category].push(building);
    if (!building.mergedIntoBuildingId) {
      availableByCategory[building.category].push(building);
    }
  });

  return { allBaseByCategory, availableByCategory };
}

function sourceBuildingsFromIds(city: CityState, sourceBuildingIds: string[]) {
  const sourceBuildingIdSet = new Set(sourceBuildingIds);
  return city.buildings.filter((building) => sourceBuildingIdSet.has(building.id));
}

function sameSourceIds(left: string[], right: string[]) {
  if (left.length !== right.length) return false;
  return left.every((id, index) => id === right[index]);
}

function settlementSummaryLine(category: TaskCategory, sourceCount: number) {
  const label = TASK_CATEGORY_LABELS[category];
  return `今天完成 ${sourceCount} 次${label}建设，${label}区升级了 1 次。`;
}

function noUpgradeSummaryLine() {
  return "今天的城市已经保存，暂时没有满足 3 合 1 的建筑。";
}

function createReport(
  city: CityState,
  settledAt: string,
  upgradedBuildings: BuildingInstance[],
  consumedBuildingIds: string[],
  summaryLines: string[],
): SettlementReport {
  const { allBaseByCategory, availableByCategory } = collectBaseGroups(
    city.buildings,
  );
  const baseBuildings = CATEGORIES.reduce(
    (sum, category) => sum + allBaseByCategory[category].length,
    0,
  );

  return {
    settledAt,
    totalBuildings: city.buildings.length,
    baseBuildings,
    upgradedBuildings,
    consumedBuildingIds,
    categoryProgress: buildProgress(allBaseByCategory, availableByCategory),
    summaryLines,
  };
}

function createNoopResult(city: CityState, nowIso: string): SettlementResult {
  const nextCity = {
    ...city,
    lastUpgradeBuildingIds: [],
  };
  const summaryLines = [noUpgradeSummaryLine()];

  return {
    city: nextCity,
    report: createReport(nextCity, nowIso, [], [], summaryLines),
    summaryLines,
  };
}

function mergeSourceBuildings(
  city: CityState,
  nowIso: string,
  sourceBuildings: BuildingInstance[],
  mergeIndex: number,
) {
  const category = sourceBuildings[0].category;
  const sourceBuildingIds = sourceBuildings.map((building) => building.id);
  const upgradeId = `settlement-${category}-${nowIso}-${mergeIndex}`;
  const sourceBuildingIdSet = new Set(sourceBuildingIds);
  const upgrade: BuildingInstance = {
    id: upgradeId,
    buildingKey: DISTRICT_BUILDING_BY_CATEGORY[category],
    category,
    level: 2,
    position: sourceCenterPosition(sourceBuildings),
    rotationY: 0,
    scale: 1.16,
    createdAt: nowIso,
    sourceRewardIds: sourceBuildings.flatMap((building) => building.sourceRewardIds),
    sourceBuildingIds,
  };

  return {
    city: {
      buildings: [
        ...city.buildings.map((building) =>
          sourceBuildingIdSet.has(building.id)
            ? {
                ...building,
                mergedIntoBuildingId: upgradeId,
              }
            : building,
        ),
        upgrade,
      ],
      nextSlotIndex: (city.nextSlotIndex ?? city.buildings.length) + 1,
      lastUpgradeBuildingIds: [upgrade.id],
    },
    upgrade,
    consumedBuildingIds: sourceBuildingIds,
    summaryLine: settlementSummaryLine(category, sourceBuildings.length),
  };
}

export function getMergeCandidates(city: CityState): MergeCandidate[] {
  const { availableByCategory } = collectBaseGroups(city.buildings);

  return CATEGORIES.flatMap((category) => {
    const availableBuildings = availableByCategory[category];
    const upgradeCount = Math.floor(availableBuildings.length / 3);

    return Array.from({ length: upgradeCount }, (_, index) => {
      const sourceBuildings = availableBuildings.slice(index * 3, index * 3 + 3);
      const sourceBuildingIds = sourceBuildings.map((building) => building.id);
      const label = TASK_CATEGORY_LABELS[category];

      return {
        id: `${category}-${sourceBuildingIds.join("-")}`,
        category,
        label,
        sourceBuildingIds,
        upgradeBuildingKey: DISTRICT_BUILDING_BY_CATEGORY[category],
      };
    });
  });
}

export function mergeBuildingCandidate(
  city: CityState,
  sourceBuildingIds: string[],
  nowIso: string,
): SettlementResult {
  const candidates = getMergeCandidates(city);
  const candidateIndex = candidates.findIndex((candidate) =>
    sameSourceIds(candidate.sourceBuildingIds, sourceBuildingIds),
  );

  if (candidateIndex < 0) {
    return createNoopResult(city, nowIso);
  }

  const sourceBuildings = sourceBuildingsFromIds(city, sourceBuildingIds);

  if (
    sourceBuildings.length !== 3 ||
    sourceBuildings.some(
      (building) =>
        building.level !== 1 ||
        building.mergedIntoBuildingId ||
        building.category !== sourceBuildings[0].category,
    )
  ) {
    return createNoopResult(city, nowIso);
  }

  const merged = mergeSourceBuildings(
    city,
    nowIso,
    sourceBuildings,
    candidateIndex,
  );
  const report = createReport(
    merged.city,
    nowIso,
    [merged.upgrade],
    merged.consumedBuildingIds,
    [merged.summaryLine],
  );

  return {
    city: merged.city,
    report,
    summaryLines: report.summaryLines,
  };
}

export function runDailySettlement(
  city: CityState,
  nowIso: string,
): SettlementResult {
  const candidates = getMergeCandidates(city);

  if (candidates.length === 0) {
    return createNoopResult(city, nowIso);
  }

  const merged = candidates.reduce(
    (state, candidate, index) => {
      const sourceBuildings = sourceBuildingsFromIds(
        state.city,
        candidate.sourceBuildingIds,
      );

      if (sourceBuildings.length !== 3) return state;

      const result = mergeSourceBuildings(
        state.city,
        nowIso,
        sourceBuildings,
        index,
      );

      return {
        city: result.city,
        upgradedBuildings: [...state.upgradedBuildings, result.upgrade],
        consumedBuildingIds: [
          ...state.consumedBuildingIds,
          ...result.consumedBuildingIds,
        ],
        summaryLines: [...state.summaryLines, result.summaryLine],
      };
    },
    {
      city,
      upgradedBuildings: [] as BuildingInstance[],
      consumedBuildingIds: [] as string[],
      summaryLines: [] as string[],
    },
  );

  if (merged.upgradedBuildings.length === 0) {
    return createNoopResult(city, nowIso);
  }

  const nextCity = {
    ...merged.city,
    lastUpgradeBuildingIds: merged.upgradedBuildings.map(
      (building) => building.id,
    ),
  };
  const report = createReport(
    nextCity,
    nowIso,
    merged.upgradedBuildings,
    merged.consumedBuildingIds,
    merged.summaryLines,
  );

  return {
    city: nextCity,
    report,
    summaryLines: report.summaryLines,
  };
}

import { describe, expect, it } from "vitest";
import {
  getMergeCandidates,
  mergeBuildingCandidate,
  runDailySettlement,
} from "./dailySettlement";
import type { BuildingInstance, CityState } from "./cityTypes";

function createBuilding(
  index: number,
  overrides: Partial<BuildingInstance> = {},
): BuildingInstance {
  return {
    id: `building-${index}`,
    buildingKey: "study-book-house",
    category: "study",
    level: 1,
    position: { x: index, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-02T09:00:00.000Z",
    sourceRewardIds: [`reward-${index}`],
    ...overrides,
  };
}

function createCity(count: number): CityState {
  return {
    nextSlotIndex: count,
    lastUpgradeBuildingIds: [],
    buildings: Array.from({ length: count }, (_, index) =>
      createBuilding(index),
    ),
  };
}

describe("runDailySettlement", () => {
  it("reports merge candidates without changing the city", () => {
    const city = createCity(3);
    const candidates = getMergeCandidates(city);

    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      category: "study",
      sourceBuildingIds: ["building-0", "building-1", "building-2"],
      upgradeBuildingKey: "study-academy-street",
    });
    expect(city.buildings.every((building) => !building.mergedIntoBuildingId)).toBe(
      true,
    );
  });

  it("manually merges one candidate and hides its source buildings", () => {
    const city = createCity(3);
    const candidate = getMergeCandidates(city)[0];
    const result = mergeBuildingCandidate(
      city,
      candidate.sourceBuildingIds,
      "2026-07-02T22:00:00.000Z",
    );
    const upgrade = result.report.upgradedBuildings[0];

    expect(result.city.buildings).toHaveLength(4);
    expect(
      result.city.buildings.filter(
        (building) => building.mergedIntoBuildingId === upgrade.id,
      ),
    ).toHaveLength(3);
    expect(upgrade).toMatchObject({
      buildingKey: "study-academy-street",
      category: "study",
      level: 2,
      sourceBuildingIds: ["building-0", "building-1", "building-2"],
      sourceRewardIds: ["reward-0", "reward-1", "reward-2"],
    });
    expect(result.report.categoryProgress.study.availableForUpgrade).toBe(0);
  });

  it("creates a level 2 district and hides the three source buildings", () => {
    const result = runDailySettlement(
      createCity(3),
      "2026-07-02T22:00:00.000Z",
    );

    const upgrade = result.report.upgradedBuildings[0];

    expect(result.city.buildings).toHaveLength(4);
    expect(upgrade).toMatchObject({
      buildingKey: "study-academy-street",
      category: "study",
      level: 2,
      sourceBuildingIds: ["building-0", "building-1", "building-2"],
      sourceRewardIds: ["reward-0", "reward-1", "reward-2"],
    });
    expect(result.city.buildings.at(-1)?.id).toBe(upgrade.id);
    expect(
      result.city.buildings.filter(
        (building) => building.mergedIntoBuildingId === upgrade.id,
      ),
    ).toHaveLength(3);
    expect(result.city.lastUpgradeBuildingIds).toEqual([upgrade.id]);
    expect(result.report.consumedBuildingIds).toEqual([
      "building-0",
      "building-1",
      "building-2",
    ]);
    expect(result.report.categoryProgress.study.availableForUpgrade).toBe(0);
    expect(result.report.summaryLines[0]).toContain("学习区升级了");
  });

  it("does not create duplicate upgrades from buildings that were already merged", () => {
    const first = runDailySettlement(createCity(3), "2026-07-02T22:00:00.000Z");
    const second = runDailySettlement(
      first.city,
      "2026-07-02T23:00:00.000Z",
    );

    expect(second.city.buildings).toHaveLength(4);
    expect(second.city.lastUpgradeBuildingIds).toEqual([]);
    expect(second.report.upgradedBuildings).toHaveLength(0);
    expect(second.report.summaryLines).toEqual([
      "今天的城市已经保存，暂时没有满足 3 合 1 的建筑。",
    ]);
  });

  it("creates multiple upgrades when a category has six unmerged basic buildings", () => {
    const result = runDailySettlement(
      createCity(6),
      "2026-07-02T22:00:00.000Z",
    );

    expect(result.report.upgradedBuildings).toHaveLength(2);
    expect(result.city.buildings).toHaveLength(8);
    expect(result.city.lastUpgradeBuildingIds).toHaveLength(2);
    expect(
      result.city.buildings
        .filter((building) => !building.mergedIntoBuildingId)
        .every((building) => building.level === 2),
    ).toBe(true);
    expect(result.report.consumedBuildingIds).toHaveLength(6);
  });

  it("reports category progress toward unlocks", () => {
    const result = runDailySettlement(
      {
        ...createCity(2),
        buildings: [
          createBuilding(0),
          createBuilding(1),
          createBuilding(2, {
            id: "exercise-0",
            buildingKey: "green-tree",
            category: "exercise",
          }),
        ],
      },
      "2026-07-02T22:00:00.000Z",
    );

    expect(result.report.categoryProgress.study).toMatchObject({
      category: "study",
      totalBasicBuildings: 2,
      availableForUpgrade: 2,
      nextUpgradeIn: 1,
      unlockedTier: "basic",
    });
    expect(result.report.categoryProgress.exercise).toMatchObject({
      category: "exercise",
      totalBasicBuildings: 1,
      availableForUpgrade: 1,
      nextUpgradeIn: 2,
      unlockedTier: "basic",
    });
  });
});

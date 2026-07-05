import { describe, expect, it } from "vitest";
import type { RewardToken } from "../rewards/rewardRules";
import {
  autoPlaceBuilding,
  BUILDING_CLUSTER_ALIGNMENT_RADIUS,
  BUILDING_PLACEMENT_RADIUS,
  BUILDING_PLACEMENT_GRID_STEP,
  commitBuildingPlacement,
  deleteBuilding,
  moveBuilding,
  placeRewardBuilding,
  rotateBuilding,
  setBuildingPosition,
  snapBuildingPosition,
} from "./cityEngine";
import { EMPTY_CITY_STATE } from "./cityTypes";

const reward: RewardToken = {
  id: "reward-1",
  sessionId: "session-1",
  category: "study",
  rewardType: "basic-building",
  buildingKey: "study-book-house",
  grantedAt: "2026-07-02T09:25:00.000Z",
  claimed: false,
};

describe("placeRewardBuilding", () => {
  it("places the first reward building at the center", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);

    expect(city.nextSlotIndex).toBe(1);
    expect(city.buildings[0]).toMatchObject({
      id: "building-reward-1",
      buildingKey: "study-book-house",
      category: "study",
      level: 1,
      position: { x: 0, y: 0, z: 0 },
      sourceRewardIds: ["reward-1"],
    });
  });

  it("keeps existing buildings and appends new ones", () => {
    const first = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const second = placeRewardBuilding(first, { ...reward, id: "reward-2" });

    expect(second.buildings).toHaveLength(2);
    expect(second.buildings[1].id).toBe("building-reward-2");
    expect(second.nextSlotIndex).toBe(2);
  });

  it("places later buildings from the same day around the first building of that day", () => {
    const first = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const second = placeRewardBuilding(first, {
      ...reward,
      id: "reward-2",
      grantedAt: "2026-07-02T10:25:00.000Z",
    });

    const anchor = second.buildings[0].position;
    const next = second.buildings[1].position;
    const distance = Math.hypot(next.x - anchor.x, next.z - anchor.z);

    expect(distance).toBeGreaterThan(0.7);
    expect(distance).toBeLessThan(1.7);
  });
});

describe("building placement helpers", () => {
  it("moves a building by a grid delta", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const moved = moveBuilding(city, "building-reward-1", { x: 0.5, z: -0.25 });

    expect(moved.buildings[0].position).toEqual({ x: 0.5, y: 0, z: -0.25 });
  });

  it("rotates a building by radians", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const rotated = rotateBuilding(city, "building-reward-1", Math.PI / 2);

    expect(rotated.buildings[0].rotationY).toBeCloseTo(Math.PI / 2);
  });

  it("deletes one building while keeping placement sequence metadata", () => {
    const first = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const city = placeRewardBuilding(first, { ...reward, id: "reward-2" });
    const deleted = deleteBuilding(city, "building-reward-1");

    expect(deleted.buildings).toHaveLength(1);
    expect(deleted.buildings[0].id).toBe("building-reward-2");
    expect(deleted.nextSlotIndex).toBe(2);
  });

  it("restores hidden child buildings when deleting a merged parent", () => {
    const city = {
      nextSlotIndex: 3,
      lastUpgradeBuildingIds: ["upgrade-1"],
      buildings: [
        {
          id: "building-1",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 0, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T09:00:00.000Z",
          sourceRewardIds: ["reward-1"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "building-2",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 1, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T10:00:00.000Z",
          sourceRewardIds: ["reward-2"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "building-3",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 2, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T11:00:00.000Z",
          sourceRewardIds: ["reward-3"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "upgrade-1",
          buildingKey: "study-academy-street",
          category: "study" as const,
          level: 2 as const,
          position: { x: 1, y: 0, z: 0 },
          rotationY: 0,
          scale: 1.16,
          createdAt: "2026-07-02T22:00:00.000Z",
          sourceRewardIds: ["reward-1", "reward-2", "reward-3"],
          sourceBuildingIds: ["building-1", "building-2", "building-3"],
        },
      ],
    };

    const deleted = deleteBuilding(city, "upgrade-1", "restore-children");

    expect(deleted.buildings.map((building) => building.id)).toEqual([
      "building-1",
      "building-2",
      "building-3",
    ]);
    expect(deleted.buildings.every((building) => !building.mergedIntoBuildingId))
      .toBe(true);
    expect(deleted.lastUpgradeBuildingIds).toEqual([]);
  });

  it("can delete a merged parent together with its child buildings", () => {
    const city = {
      nextSlotIndex: 3,
      lastUpgradeBuildingIds: ["upgrade-1"],
      buildings: [
        {
          id: "building-1",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 0, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T09:00:00.000Z",
          sourceRewardIds: ["reward-1"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "building-2",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 1, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T10:00:00.000Z",
          sourceRewardIds: ["reward-2"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "building-3",
          buildingKey: "study-book-house",
          category: "study" as const,
          level: 1 as const,
          position: { x: 2, y: 0, z: 0 },
          rotationY: 0,
          scale: 1,
          createdAt: "2026-07-02T11:00:00.000Z",
          sourceRewardIds: ["reward-3"],
          mergedIntoBuildingId: "upgrade-1",
        },
        {
          id: "upgrade-1",
          buildingKey: "study-academy-street",
          category: "study" as const,
          level: 2 as const,
          position: { x: 1, y: 0, z: 0 },
          rotationY: 0,
          scale: 1.16,
          createdAt: "2026-07-02T22:00:00.000Z",
          sourceRewardIds: ["reward-1", "reward-2", "reward-3"],
          sourceBuildingIds: ["building-1", "building-2", "building-3"],
        },
      ],
    };

    const deleted = deleteBuilding(city, "upgrade-1", "with-children");

    expect(deleted.buildings).toEqual([]);
    expect(deleted.lastUpgradeBuildingIds).toEqual([]);
  });

  it("restores automatic placement for a building", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const moved = moveBuilding(city, "building-reward-1", { x: 2, z: 2 });
    const restored = autoPlaceBuilding(moved, "building-reward-1");

    expect(restored.buildings[0].position).toEqual({ x: 0, y: 0, z: 0 });
  });

  it("sets a building to an absolute ground position", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const placed = setBuildingPosition(city, "building-reward-1", {
      x: 1.2,
      y: 2,
      z: -0.8,
    });

    expect(placed.buildings[0].position).toEqual({ x: 1.2, y: 0, z: -0.8 });
  });

  it("keeps dragged buildings inside the playable island radius", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const placed = setBuildingPosition(city, "building-reward-1", {
      x: 20,
      y: 0,
      z: 0,
    });

    expect(placed.buildings[0].position.x).toBeCloseTo(
      BUILDING_PLACEMENT_RADIUS,
    );
    expect(placed.buildings[0].position.z).toBe(0);
  });

  it("snaps dropped buildings to the invisible placement grid", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const snapped = snapBuildingPosition(city, "building-reward-1", {
      x: BUILDING_PLACEMENT_GRID_STEP * 1.55,
      y: 4,
      z: -BUILDING_PLACEMENT_GRID_STEP * 1.2,
    });

    expect(snapped).toEqual({
      x: BUILDING_PLACEMENT_GRID_STEP * 2,
      y: 0,
      z: -BUILDING_PLACEMENT_GRID_STEP,
    });
  });

  it("aligns a dropped building into a nearby settlement slot", () => {
    const first = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const city = placeRewardBuilding(first, {
      ...reward,
      id: "reward-2",
      grantedAt: "2026-07-02T10:25:00.000Z",
    });
    const snapped = snapBuildingPosition(city, "building-reward-2", {
      x: 0.82,
      y: 0,
      z: 0.08,
    });

    expect(snapped.x).toBeCloseTo(BUILDING_CLUSTER_ALIGNMENT_RADIUS);
    expect(snapped.z).toBeCloseTo(0);
  });

  it("commits a snapped building placement", () => {
    const city = placeRewardBuilding(EMPTY_CITY_STATE, reward);
    const committed = commitBuildingPlacement(city, "building-reward-1", {
      x: BUILDING_PLACEMENT_GRID_STEP * 1.55,
      y: 0,
      z: 0,
    });

    expect(committed.buildings[0].position.x).toBe(
      BUILDING_PLACEMENT_GRID_STEP * 2,
    );
  });
});

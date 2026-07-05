import type { RewardToken } from "../rewards/rewardRules";
import type { BuildingInstance, CityState } from "./cityTypes";

const SLOT_RADIUS = 1.85;
const DAILY_CLUSTER_RADIUS = 1.28;
export const BUILDING_PLACEMENT_RADIUS = 3.45;
export const BUILDING_PLACEMENT_GRID_STEP = 0.42;
export const BUILDING_CLUSTER_ALIGNMENT_RADIUS = 1.02;
const BUILDING_CLUSTER_ALIGNMENT_DISTANCE = 1.26;
const BUILDING_CLUSTER_OCCUPIED_DISTANCE = 0.28;

type BuildingPosition = BuildingInstance["position"];
export type DeleteBuildingMode = "restore-children" | "with-children";

function clampToPlacementRadius(position: BuildingPosition): BuildingPosition {
  const distance = Math.hypot(position.x, position.z);

  if (distance <= BUILDING_PLACEMENT_RADIUS) {
    return { x: position.x, y: 0, z: position.z };
  }

  const scale = BUILDING_PLACEMENT_RADIUS / distance;

  return {
    x: position.x * scale,
    y: 0,
    z: position.z * scale,
  };
}

function snapToGrid(position: BuildingPosition): BuildingPosition {
  return {
    x:
      Math.round(position.x / BUILDING_PLACEMENT_GRID_STEP) *
      BUILDING_PLACEMENT_GRID_STEP,
    y: 0,
    z:
      Math.round(position.z / BUILDING_PLACEMENT_GRID_STEP) *
      BUILDING_PLACEMENT_GRID_STEP,
  };
}

function distance2d(a: BuildingPosition, b: BuildingPosition) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function clusterSlotPositions(anchor: BuildingPosition): BuildingPosition[] {
  const diagonal = BUILDING_CLUSTER_ALIGNMENT_RADIUS / Math.SQRT2;

  return [
    { x: anchor.x + BUILDING_CLUSTER_ALIGNMENT_RADIUS, y: 0, z: anchor.z },
    { x: anchor.x + diagonal, y: 0, z: anchor.z + diagonal },
    { x: anchor.x, y: 0, z: anchor.z + BUILDING_CLUSTER_ALIGNMENT_RADIUS },
    { x: anchor.x - diagonal, y: 0, z: anchor.z + diagonal },
    { x: anchor.x - BUILDING_CLUSTER_ALIGNMENT_RADIUS, y: 0, z: anchor.z },
    { x: anchor.x - diagonal, y: 0, z: anchor.z - diagonal },
    { x: anchor.x, y: 0, z: anchor.z - BUILDING_CLUSTER_ALIGNMENT_RADIUS },
    { x: anchor.x + diagonal, y: 0, z: anchor.z - diagonal },
  ];
}

function nearestSettlementSlot(
  buildings: BuildingInstance[],
  buildingId: string,
  position: BuildingPosition,
) {
  const otherBuildings = buildings.filter((building) => building.id !== buildingId);
  const nearestBuilding = otherBuildings
    .map((building) => ({
      building,
      distance: distance2d(building.position, position),
    }))
    .filter((item) => item.distance <= BUILDING_CLUSTER_ALIGNMENT_DISTANCE)
    .sort((a, b) => a.distance - b.distance)[0]?.building;

  if (!nearestBuilding) return null;

  return clusterSlotPositions(nearestBuilding.position)
    .map((slot) => ({
      slot,
      distance: distance2d(slot, position),
      occupied: otherBuildings.some(
        (building) =>
          building.id !== nearestBuilding.id &&
          distance2d(building.position, slot) < BUILDING_CLUSTER_OCCUPIED_DISTANCE,
      ),
    }))
    .sort((a, b) => {
      if (a.occupied !== b.occupied) return a.occupied ? 1 : -1;
      return a.distance - b.distance;
    })[0]?.slot;
}

function slotPosition(index: number) {
  if (index === 0) return { x: 0, y: 0, z: 0 };

  const ring = Math.ceil(index / 8);
  const angleStep = (Math.PI * 2) / 8;
  const angle = (index % 8) * angleStep + ring * 0.22;

  return {
    x: Math.cos(angle) * SLOT_RADIUS * ring,
    y: 0,
    z: Math.sin(angle) * SLOT_RADIUS * ring,
  };
}

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

function dailyClusterOffset(index: number) {
  const ring = Math.ceil(index / 8);
  const angleStep = (Math.PI * 2) / 8;
  const angle = ((index - 1) % 8) * angleStep + ring * 0.18;

  return {
    x: Math.cos(angle) * DAILY_CLUSTER_RADIUS * ring,
    z: Math.sin(angle) * DAILY_CLUSTER_RADIUS * ring,
  };
}

function rewardPosition(city: CityState, reward: RewardToken) {
  const rewardDay = dayKey(reward.grantedAt);
  const sameDayBuildings = city.buildings.filter(
    (building) => dayKey(building.createdAt) === rewardDay,
  );

  if (sameDayBuildings.length === 0) {
    return slotPosition(city.nextSlotIndex);
  }

  const anchor = sameDayBuildings[0].position;
  const offset = dailyClusterOffset(sameDayBuildings.length);

  return {
    x: anchor.x + offset.x,
    y: 0,
    z: anchor.z + offset.z,
  };
}

function automaticPositionForExistingBuilding(
  city: CityState,
  building: BuildingInstance,
) {
  const sameDayBuildings = city.buildings
    .filter((item) => dayKey(item.createdAt) === dayKey(building.createdAt))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const sameDayIndex = sameDayBuildings.findIndex(
    (item) => item.id === building.id,
  );

  if (sameDayIndex <= 0) {
    const cityIndex = city.buildings.findIndex((item) => item.id === building.id);
    return slotPosition(Math.max(0, cityIndex));
  }

  const anchor = sameDayBuildings[0].position;
  const offset = dailyClusterOffset(sameDayIndex);

  return {
    x: anchor.x + offset.x,
    y: 0,
    z: anchor.z + offset.z,
  };
}

export function placeRewardBuilding(
  city: CityState,
  reward: RewardToken,
): CityState {
  const position = rewardPosition(city, reward);
  const level = reward.buildingLevel ?? 1;
  const building: BuildingInstance = {
    id: `building-${reward.id}`,
    buildingKey: reward.buildingKey,
    category: reward.category,
    level,
    position,
    rotationY: (city.nextSlotIndex % 4) * (Math.PI / 2),
    scale: 1 + (level - 1) * 0.09,
    createdAt: reward.grantedAt,
    sourceRewardIds: [reward.id],
  };

  return {
    buildings: [...city.buildings, building],
    nextSlotIndex: city.nextSlotIndex + 1,
    lastUpgradeBuildingIds: [],
  };
}

export function moveBuilding(
  city: CityState,
  buildingId: string,
  delta: { x: number; z: number },
): CityState {
  return {
    ...city,
    buildings: city.buildings.map((building) =>
      building.id === buildingId
        ? {
            ...building,
            position: {
              x: building.position.x + delta.x,
              y: building.position.y,
              z: building.position.z + delta.z,
            },
          }
        : building,
    ),
  };
}

export function setBuildingPosition(
  city: CityState,
  buildingId: string,
  position: BuildingPosition,
): CityState {
  return {
    ...city,
    buildings: city.buildings.map((building) =>
      building.id === buildingId
        ? {
            ...building,
            position: clampToPlacementRadius(position),
          }
        : building,
    ),
  };
}

export function snapBuildingPosition(
  city: CityState,
  buildingId: string,
  position: BuildingPosition,
): BuildingPosition {
  const snapped = snapToGrid(clampToPlacementRadius(position));
  const settlementSlot = nearestSettlementSlot(
    city.buildings,
    buildingId,
    snapped,
  );

  return clampToPlacementRadius(settlementSlot ?? snapped);
}

export function commitBuildingPlacement(
  city: CityState,
  buildingId: string,
  position: BuildingPosition,
): CityState {
  return setBuildingPosition(
    city,
    buildingId,
    snapBuildingPosition(city, buildingId, position),
  );
}

export function rotateBuilding(
  city: CityState,
  buildingId: string,
  radians: number,
): CityState {
  return {
    ...city,
    buildings: city.buildings.map((building) =>
      building.id === buildingId
        ? {
            ...building,
            rotationY: building.rotationY + radians,
          }
        : building,
    ),
  };
}

export function deleteBuilding(
  city: CityState,
  buildingId: string,
  mode: DeleteBuildingMode = "restore-children",
): CityState {
  const targetBuilding = city.buildings.find(
    (building) => building.id === buildingId,
  );
  const childBuildingIds = new Set(
    targetBuilding?.sourceBuildingIds ??
      city.buildings
        .filter((building) => building.mergedIntoBuildingId === buildingId)
        .map((building) => building.id),
  );
  const removedBuildingIds = new Set([buildingId]);

  if (mode === "with-children") {
    childBuildingIds.forEach((id) => removedBuildingIds.add(id));
  }

  return {
    ...city,
    buildings: city.buildings.flatMap((building) => {
      if (removedBuildingIds.has(building.id)) {
        return [];
      }

      if (mode === "restore-children" && building.mergedIntoBuildingId === buildingId) {
        const restoredBuilding = { ...building };
        delete restoredBuilding.mergedIntoBuildingId;
        return [restoredBuilding];
      }

      return [building];
    }),
    lastUpgradeBuildingIds: city.lastUpgradeBuildingIds.filter(
      (id) => id !== buildingId,
    ),
  };
}

export function autoPlaceBuilding(
  city: CityState,
  buildingId: string,
): CityState {
  return {
    ...city,
    buildings: city.buildings.map((building) =>
      building.id === buildingId
        ? {
            ...building,
            position: automaticPositionForExistingBuilding(city, building),
          }
        : building,
    ),
  };
}

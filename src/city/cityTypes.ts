import type { TaskCategory } from "../tasks/taskTypes";

export type BuildingLevel = 1 | 2 | 3 | 4;

export type BuildingInstance = {
  id: string;
  buildingKey: string;
  category: TaskCategory;
  level: BuildingLevel;
  position: { x: number; y: number; z: number };
  rotationY: number;
  scale: number;
  createdAt: string;
  sourceRewardIds: string[];
  mergedIntoBuildingId?: string;
  sourceBuildingIds?: string[];
};

export type CityState = {
  buildings: BuildingInstance[];
  nextSlotIndex: number;
  lastUpgradeBuildingIds: string[];
};

export const EMPTY_CITY_STATE: CityState = {
  buildings: [],
  nextSlotIndex: 0,
  lastUpgradeBuildingIds: [],
};

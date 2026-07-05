import type { TaskCategory } from "../tasks/taskTypes";
import type { BuildingLevel } from "../city/cityTypes";
import type { FocusSession } from "../timer/timerEngine";

export type RewardType =
  | "basic-building"
  | "district-upgrade"
  | "landmark-fragment"
  | "landmark";

export type RewardToken = {
  id: string;
  sessionId: string;
  category: TaskCategory;
  rewardType: RewardType;
  buildingKey: string;
  buildingLevel?: BuildingLevel;
  immersionTier?: ImmersionRewardTierId;
  grantedAt: string;
  claimed: boolean;
};

export type ImmersionRewardTierId = "30m" | "1h" | "2h" | "3h";

export type ImmersionRewardTier = {
  id: ImmersionRewardTierId;
  label: string;
  minimumSeconds: number;
  buildingLevel: BuildingLevel;
};

const BASIC_BUILDING_BY_CATEGORY: Record<TaskCategory, string> = {
  study: "study-book-house",
  work: "workshop",
  exercise: "green-tree",
  reading: "bookshop",
  rest: "quiet-garden",
  custom: "color-house",
};

export const IMMERSION_REWARD_TIERS: readonly ImmersionRewardTier[] = [
  {
    id: "30m",
    label: "30 分钟",
    minimumSeconds: 30 * 60,
    buildingLevel: 1,
  },
  {
    id: "1h",
    label: "1 小时",
    minimumSeconds: 60 * 60,
    buildingLevel: 2,
  },
  {
    id: "2h",
    label: "2 小时",
    minimumSeconds: 2 * 60 * 60,
    buildingLevel: 3,
  },
  {
    id: "3h",
    label: "3 小时",
    minimumSeconds: 3 * 60 * 60,
    buildingLevel: 4,
  },
];

export function getImmersionRewardTier(
  focusedSeconds: number,
): ImmersionRewardTier | null {
  for (let index = IMMERSION_REWARD_TIERS.length - 1; index >= 0; index -= 1) {
    const tier = IMMERSION_REWARD_TIERS[index];
    if (focusedSeconds >= tier.minimumSeconds) return tier;
  }

  return null;
}

export function createRewardForCompletedSession(
  session: FocusSession,
  nowIso: string,
): RewardToken | null {
  if (session.status !== "completed") {
    throw new Error("Only completed sessions can create rewards.");
  }

  const immersionTier =
    session.kind === "immersion"
      ? getImmersionRewardTier(session.focusedSeconds)
      : null;

  if (session.kind === "immersion" && !immersionTier) {
    return null;
  }

  return {
    id: `reward-${session.id}`,
    sessionId: session.id,
    category: session.category,
    rewardType: "basic-building",
    buildingKey: BASIC_BUILDING_BY_CATEGORY[session.category],
    buildingLevel: immersionTier?.buildingLevel,
    immersionTier: immersionTier?.id,
    grantedAt: nowIso,
    claimed: false,
  };
}

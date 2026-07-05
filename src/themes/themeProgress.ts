import type { RewardToken } from "../rewards/rewardRules";
import type { TaskCategory } from "../tasks/taskTypes";

export type ThemeStage = {
  id: string;
  title: string;
  requiredFocusCount: number;
  description: string;
};

export type CategoryThemeRoute = {
  category: TaskCategory;
  title: string;
  shortName: string;
  accentColor: string;
  softColor: string;
  description: string;
  stages: ThemeStage[];
};

export type CategoryThemeProgress = {
  route: CategoryThemeRoute;
  totalFocusCount: number;
  currentStage: ThemeStage;
  nextStage: ThemeStage | null;
  remainingToNextStage: number;
  stageProgressRatio: number;
};

export type ThemeProgressByCategory = Record<
  TaskCategory,
  CategoryThemeProgress
>;

export const THEME_CATEGORY_ORDER: TaskCategory[] = [
  "study",
  "work",
  "exercise",
  "reading",
  "rest",
  "custom",
];

const SHARED_STAGE_IDS = [
  "seed",
  "base",
  "district",
  "landmark",
  "mastery",
] as const;

function stages(
  base: string,
  district: string,
  landmark: string,
  mastery: string,
): ThemeStage[] {
  return [
    {
      id: SHARED_STAGE_IDS[0],
      title: "待点亮",
      requiredFocusCount: 0,
      description: "完成一次专注后，这条主题路线会开始生长。",
    },
    {
      id: SHARED_STAGE_IDS[1],
      title: base,
      requiredFocusCount: 1,
      description: "已经出现第一座基础建筑，可以继续积累同类任务。",
    },
    {
      id: SHARED_STAGE_IDS[2],
      title: district,
      requiredFocusCount: 3,
      description: "达到三合一门槛，这类建筑可以发展成主题街区。",
    },
    {
      id: SHARED_STAGE_IDS[3],
      title: landmark,
      requiredFocusCount: 9,
      description: "主题已经形成稳定方向，下一步适合设计地标奖励。",
    },
    {
      id: SHARED_STAGE_IDS[4],
      title: mastery,
      requiredFocusCount: 18,
      description: "这条路线进入成熟阶段，可以解锁专属岛屿或高级外观。",
    },
  ];
}

export const CATEGORY_THEME_ROUTES: Record<TaskCategory, CategoryThemeRoute> = {
  study: {
    category: "study",
    title: "学术宫殿",
    shortName: "学习",
    accentColor: "#2f78c4",
    softColor: "#d8ecff",
    description: "把学习专注转化为书屋、学院街区和知识宫殿。",
    stages: stages("书屋", "学院街区", "知识宫殿", "学术王城"),
  },
  work: {
    category: "work",
    title: "工坊城邦",
    shortName: "工作",
    accentColor: "#c65b45",
    softColor: "#ffe0d4",
    description: "把工作推进转化为工坊、匠人街区和创造工会。",
    stages: stages("手作工坊", "匠人街区", "创造工会", "工坊城邦"),
  },
  exercise: {
    category: "exercise",
    title: "生态运动岛",
    shortName: "运动",
    accentColor: "#4e9a58",
    softColor: "#dcf2d8",
    description: "把运动习惯转化为绿地、训练场和生态地标。",
    stages: stages("绿地训练场", "生态园区", "生命树地标", "生态运动岛"),
  },
  reading: {
    category: "reading",
    title: "图书街",
    shortName: "阅读",
    accentColor: "#7b62c8",
    softColor: "#e6defb",
    description: "把阅读时间转化为书店、文化街和藏书高塔。",
    stages: stages("街角书店", "文化街区", "藏书高塔", "图书城"),
  },
  rest: {
    category: "rest",
    title: "静心庭院",
    shortName: "休息",
    accentColor: "#3e9b8b",
    softColor: "#d9f4ef",
    description: "把休息恢复转化为凉亭、庭院和安静的疗愈空间。",
    stages: stages("安静凉亭", "静心庭院", "月光茶苑", "疗愈花园"),
  },
  custom: {
    category: "custom",
    title: "彩色自由区",
    shortName: "自定义",
    accentColor: "#d76f9a",
    softColor: "#ffe0ed",
    description: "把自定义目标转化为彩色建筑和个人纪念地标。",
    stages: stages("彩色小屋", "自由街区", "纪念塔", "个人王国"),
  },
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function getThemeProgress(
  route: CategoryThemeRoute,
  totalFocusCount: number,
): CategoryThemeProgress {
  const currentStage = [...route.stages]
    .reverse()
    .find((stage) => totalFocusCount >= stage.requiredFocusCount) ??
    route.stages[0];
  const nextStage =
    route.stages.find(
      (stage) => stage.requiredFocusCount > currentStage.requiredFocusCount,
    ) ?? null;
  const remainingToNextStage = nextStage
    ? Math.max(0, nextStage.requiredFocusCount - totalFocusCount)
    : 0;
  const stageProgressRatio = nextStage
    ? clamp01(
        (totalFocusCount - currentStage.requiredFocusCount) /
          (nextStage.requiredFocusCount - currentStage.requiredFocusCount),
      )
    : 1;

  return {
    route,
    totalFocusCount,
    currentStage,
    nextStage,
    remainingToNextStage,
    stageProgressRatio,
  };
}

export function createThemeProgressFromRewards(
  rewards: RewardToken[],
): ThemeProgressByCategory {
  const counts = THEME_CATEGORY_ORDER.reduce(
    (result, category) => {
      result[category] = 0;
      return result;
    },
    {} as Record<TaskCategory, number>,
  );

  rewards.forEach((reward) => {
    counts[reward.category] += 1;
  });

  return THEME_CATEGORY_ORDER.reduce(
    (result, category) => {
      result[category] = getThemeProgress(
        CATEGORY_THEME_ROUTES[category],
        counts[category],
      );
      return result;
    },
    {} as ThemeProgressByCategory,
  );
}

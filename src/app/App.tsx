import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import buildingPopSoundUrl from "../assets/sounds/building_pop.wav?url";
import upgradeSoundUrl from "../assets/sounds/upgrade.wav?url";
import { buildCityArchive } from "../archive/cityArchive";
import { CityArchiveDrawer } from "../archive/CityArchiveDrawer";
import { AudioControlPanel } from "../audio/AudioControlPanel";
import { findSoundCueSlot, type SoundCueId } from "../audio/audioAssets";
import { BuildingList } from "../city/BuildingList";
import type { BuildingInstance } from "../city/cityTypes";
import {
  getMergeCandidates,
  type CategoryProgress,
  type UnlockTier,
} from "../city/dailySettlement";
import { buildFocusReview } from "../history/focusReview";
import { FocusReviewPanel } from "../history/FocusReviewPanel";
import {
  formatTimerPageTitle,
  readNotificationPermission,
  requestTimerNotificationPermission,
  showTimerNotification,
  type TimerNotificationPermission,
} from "../notifications/timerNotifications";
import { getImmersionRewardTier } from "../rewards/rewardRules";
import {
  SessionReviewModal,
  type SessionReviewSubmit,
} from "../review/SessionReviewModal";
import { CityScene } from "../scene/CityScene";
import { SettingsDrawer } from "../settings/SettingsDrawer";
import {
  parseImportedState,
  serializeExportPayload,
} from "../storage/exportImport";
import { loadAppState, saveAppState } from "../storage/localPersistence";
import {
  createThemeProgressFromRewards,
  THEME_CATEGORY_ORDER,
} from "../themes/themeProgress";
import { TaskEditor } from "../tasks/TaskEditor";
import { TaskList } from "../tasks/TaskList";
import {
  TASK_CATEGORY_LABELS,
  type Task,
  type TaskCategory,
} from "../tasks/taskTypes";
import {
  getSuggestedBreakKind,
  getLocalDateKey,
  getTodayFocusStats,
  DEFAULT_TIMER_SETTINGS,
  plannedSecondsForTimer,
  type BreakTimerKind,
  type FocusSession,
} from "../timer/timerEngine";
import { TimerPanel } from "../timer/TimerPanel";
import { Button } from "../ui/Button";
import { Shell } from "../ui/Shell";
import { Toast } from "../ui/Toast";
import { appReducer } from "./appReducer";
import type { AppState } from "./appTypes";
import { seedState } from "./seedState";

const CATEGORY_ORDER: TaskCategory[] = [
  "study",
  "work",
  "exercise",
  "reading",
  "rest",
  "custom",
];

const PLACEMENT_STEP = 0.42;

function loadInitialState(): AppState {
  if (typeof window === "undefined") return seedState;
  return loadAppState() ?? seedState;
}

function tierLabel(tier: UnlockTier) {
  if (tier === "landmark-ready") return "地标方向";
  if (tier === "district") return "二级方向";
  return "基础阶段";
}

function createLiveCategoryProgress(
  buildings: BuildingInstance[],
): Record<TaskCategory, CategoryProgress> {
  return CATEGORY_ORDER.reduce(
    (progress, category) => {
      const baseBuildings = buildings.filter(
        (building) => building.category === category && building.level === 1,
      );
      const availableForUpgrade = baseBuildings.filter(
        (building) => !building.mergedIntoBuildingId,
      ).length;
      const nextUpgradeIn =
        availableForUpgrade % 3 === 0 ? 0 : 3 - (availableForUpgrade % 3);
      const totalBasicBuildings = baseBuildings.length;
      const unlockedTier: UnlockTier =
        totalBasicBuildings >= 9
          ? "landmark-ready"
          : totalBasicBuildings >= 3
            ? "district"
            : "basic";
      const label = TASK_CATEGORY_LABELS[category];

      progress[category] = {
        category,
        label,
        totalBasicBuildings,
        availableForUpgrade,
        nextUpgradeIn,
        unlockedTier,
        message:
          unlockedTier === "basic"
            ? `${label}还差 ${nextUpgradeIn || 3} 座可升级`
            : `${label}已解锁${tierLabel(unlockedTier)}`,
      };

      return progress;
    },
    {} as Record<TaskCategory, CategoryProgress>,
  );
}

function buildingLabel(building: BuildingInstance, index: number) {
  const level = building.level === 1 ? "基础" : `Lv.${building.level}`;
  return `${TASK_CATEGORY_LABELS[building.category]} ${level} ${index + 1}`;
}

function playSound(url: string, volume = 0.36) {
  const audio = new Audio(url);
  audio.volume = volume;
  const playAttempt = audio.play();
  if (!playAttempt) return;

  void playAttempt.catch(() => {
    // Browser autoplay rules can reject audio outside a direct user gesture.
  });
}

function playSoundCue(
  cueId: SoundCueId,
  cueEnabled: boolean,
  volume: number,
) {
  if (!cueEnabled) return;

  const cue = findSoundCueSlot(cueId);
  if (cue?.url) {
    playSound(cue.url, volume);
  }
}

export function App() {
  const [state, dispatch] = useReducer(appReducer, seedState, loadInitialState);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<TimerNotificationPermission>(() => readNotificationPermission());
  const didMountAudioRef = useRef(false);
  const lastRewardMessageRef = useRef<string | null>(null);
  const lastSettlementKeyRef = useRef<string | null>(null);
  const lastImmersionTierRef = useRef<string | null>(null);

  const activeTask =
    state.tasks.find((task) => task.id === state.activeTaskId) ?? null;
  const activeSession =
    state.sessions.find((session) => session.id === state.activeSessionId) ??
    null;
  const visibleBuildings = useMemo(
    () => state.city.buildings.filter((building) => !building.mergedIntoBuildingId),
    [state.city.buildings],
  );
  const visibleCity = useMemo(
    () => ({
      ...state.city,
      buildings: visibleBuildings,
    }),
    [state.city, visibleBuildings],
  );
  const lockedTaskIds = useMemo(
    () =>
      activeSession &&
      (activeSession.status === "running" || activeSession.status === "paused")
        ? new Set([activeSession.taskId])
        : new Set<string>(),
    [activeSession],
  );
  const mergeCandidates = useMemo(
    () => getMergeCandidates(state.city),
    [state.city],
  );
  const liveProgress = useMemo(
    () => createLiveCategoryProgress(state.city.buildings),
    [state.city.buildings],
  );
  const progressEntries = Object.values(
    state.lastSettlementReport?.categoryProgress ?? liveProgress,
  );
  const availableForUpgrade = progressEntries.reduce(
    (sum, progress) => sum + progress.availableForUpgrade,
    0,
  );
  const lastUpgradeCount =
    state.lastSettlementReport?.upgradedBuildings.length ?? 0;
  const themeProgress = useMemo(
    () => createThemeProgressFromRewards(state.rewards),
    [state.rewards],
  );
  const themeProgressEntries = THEME_CATEGORY_ORDER.map(
    (category) => themeProgress[category],
  );
  const cityArchive = useMemo(
    () =>
      buildCityArchive({
        tasks: state.tasks,
        sessions: state.sessions,
        rewards: state.rewards,
        buildings: state.city.buildings,
      }),
    [state.city.buildings, state.rewards, state.sessions, state.tasks],
  );
  const todayFocusStats = useMemo(
    () => getTodayFocusStats(state.sessions),
    [state.sessions],
  );
  const focusReview = useMemo(
    () =>
      buildFocusReview({
        tasks: state.tasks,
        sessions: state.sessions,
        rewards: state.rewards,
      }),
    [state.tasks, state.sessions, state.rewards],
  );
  const suggestedBreakKind = useMemo(
    () => getSuggestedBreakKind(state.sessions, state.timerSettings),
    [state.sessions, state.timerSettings],
  );
  const todayBuildingCount = useMemo(() => {
    const todayKey = getLocalDateKey();
    return visibleBuildings.filter(
      (building) => getLocalDateKey(new Date(building.createdAt)) === todayKey,
    ).length;
  }, [visibleBuildings]);
  const selectedBuilding =
    visibleBuildings.find(
      (building) => building.id === state.selectedBuildingId,
    ) ??
    visibleBuildings.at(-1) ??
    null;
  const selectedBuildingSourceTitles = useMemo(() => {
    if (!selectedBuilding) return [];

    const titles = selectedBuilding.sourceRewardIds.flatMap((rewardId) => {
      const reward = state.rewards.find((item) => item.id === rewardId);
      const session = state.sessions.find(
        (item) => item.id === reward?.sessionId,
      );
      const task = state.tasks.find((item) => item.id === session?.taskId);

      return task?.title ? [task.title] : [];
    });

    return [...new Set(titles)];
  }, [selectedBuilding, state.rewards, state.sessions, state.tasks]);
  const pendingReviewSession =
    state.sessions.find(
      (session) =>
        session.id === state.pendingReviewSessionId &&
        session.status === "completed",
    ) ?? null;
  const pendingReviewTask = pendingReviewSession
    ? state.tasks.find((task) => task.id === pendingReviewSession.taskId) ?? null
    : null;
  const pendingReviewReward = pendingReviewSession
    ? state.rewards.find((reward) => reward.sessionId === pendingReviewSession.id) ??
      null
    : null;
  const pendingReviewBuildingLabel = pendingReviewReward
    ? `${TASK_CATEGORY_LABELS[pendingReviewReward.category]} Lv.${
        pendingReviewReward.buildingLevel ?? 1
      } 建筑`
    : null;

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    document.title = formatTimerPageTitle(activeSession);
  }, [activeSession]);

  useEffect(() => {
    if (!didMountAudioRef.current) {
      didMountAudioRef.current = true;
      lastRewardMessageRef.current = state.lastRewardMessage;
      lastSettlementKeyRef.current =
        state.lastSettlementReport?.settledAt ?? null;
      return;
    }

    if (
      state.lastRewardMessage &&
      state.lastRewardMessage !== lastRewardMessageRef.current
    ) {
      if (state.audioSettings.cueEnabled) {
        playSound(buildingPopSoundUrl, state.audioSettings.volume);
      }
    }
    lastRewardMessageRef.current = state.lastRewardMessage;
  }, [
    state.audioSettings.cueEnabled,
    state.audioSettings.volume,
    state.lastRewardMessage,
  ]);

  useEffect(() => {
    const report = state.lastSettlementReport;
    const reportKey = report?.settledAt ?? null;
    if (
      report &&
      report.upgradedBuildings.length > 0 &&
      reportKey !== lastSettlementKeyRef.current
    ) {
      if (state.audioSettings.cueEnabled) {
        playSound(upgradeSoundUrl, state.audioSettings.volume);
      }
    }
    lastSettlementKeyRef.current = reportKey;
  }, [
    state.audioSettings.cueEnabled,
    state.audioSettings.volume,
    state.lastSettlementReport,
  ]);

  useEffect(() => {
    if (activeSession?.kind !== "immersion" || activeSession.status !== "running") {
      lastImmersionTierRef.current = null;
      return;
    }

    const tier = getImmersionRewardTier(activeSession.focusedSeconds);
    if (tier && tier.id !== lastImmersionTierRef.current) {
      lastImmersionTierRef.current = tier.id;
      playSoundCue(
        "tier-unlocked",
        state.audioSettings.cueEnabled,
        state.audioSettings.volume,
      );
    }
  }, [
    activeSession?.focusedSeconds,
    activeSession?.id,
    activeSession?.kind,
    activeSession?.status,
    state.audioSettings.cueEnabled,
    state.audioSettings.volume,
  ]);

  const createTask = useCallback((task: Task) => {
    dispatch({ type: "task/add", task });
  }, []);

  const requestNotifications = useCallback(async () => {
    const permission = await requestTimerNotificationPermission();
    setNotificationPermission(permission);
  }, []);

  const updateAudioSettings = useCallback(
    (settings: Partial<AppState["audioSettings"]>) => {
      dispatch({ type: "audio/settings-update", settings });
    },
    [],
  );

  const startSession = useCallback(() => {
    if (!activeTask) return;
    playSoundCue(
      "focus-start",
      state.audioSettings.cueEnabled,
      state.audioSettings.volume,
    );
    const now = new Date().toISOString();
    const session: FocusSession = {
      id: crypto.randomUUID(),
      taskId: activeTask.id,
      category: activeTask.category,
      kind: "focus",
      mode: state.timerMode,
      plannedSeconds: plannedSecondsForTimer(
        "focus",
        state.timerMode,
        state.timerSettings,
      ),
      focusedSeconds: 0,
      startedAt: now,
      lastTickedAt: now,
      endedAt: null,
      status: "running",
    };
    dispatch({ type: "session/start", session });
  }, [
    activeTask,
    state.audioSettings.cueEnabled,
    state.audioSettings.volume,
    state.timerMode,
    state.timerSettings,
  ]);

  const startBreakSession = useCallback(
    (kind: BreakTimerKind) => {
      if (!activeTask) return;
      const now = new Date().toISOString();
      const session: FocusSession = {
        id: crypto.randomUUID(),
        taskId: activeTask.id,
        category: activeTask.category,
        kind,
        mode: kind,
        plannedSeconds: plannedSecondsForTimer(
          kind,
          kind,
          state.timerSettings,
        ),
        focusedSeconds: 0,
        startedAt: now,
        lastTickedAt: now,
        endedAt: null,
        status: "running",
      };
      dispatch({ type: "session/start", session });
    },
    [activeTask, state.timerSettings],
  );

  const startImmersionSession = useCallback(() => {
    if (!activeTask) return;
    playSoundCue(
      "focus-start",
      state.audioSettings.cueEnabled,
      state.audioSettings.volume,
    );
    const now = new Date().toISOString();
    const session: FocusSession = {
      id: crypto.randomUUID(),
      taskId: activeTask.id,
      category: activeTask.category,
      kind: "immersion",
      mode: "immersion",
      plannedSeconds: 0,
      focusedSeconds: 0,
      startedAt: now,
      lastTickedAt: now,
      endedAt: null,
      status: "running",
    };
    dispatch({ type: "session/start", session });
  }, [activeTask, state.audioSettings.cueEnabled, state.audioSettings.volume]);

  const tickSession = useCallback(() => {
    if (!activeSession) return;
    dispatch({
      type: "session/tick",
      sessionId: activeSession.id,
      tickedAt: new Date().toISOString(),
    });
  }, [activeSession]);

  const completeSession = useCallback(() => {
    if (!activeSession) return;
    const completedAt = new Date().toISOString();
    const isBreak =
      activeSession.kind === "short-break" || activeSession.kind === "long-break";
    const nextBreakKind =
      activeSession.kind === "focus"
        ? getSuggestedBreakKind(
            state.sessions.map((session) =>
              session.id === activeSession.id
                ? { ...session, status: "completed" as const, endedAt: completedAt }
                : session,
            ),
            state.timerSettings,
          )
        : null;

    playSoundCue(
      isBreak ? "break-complete" : "focus-complete",
      state.audioSettings.cueEnabled,
      state.audioSettings.volume,
    );
    showTimerNotification(
      notificationPermission,
      isBreak ? "休息完成" : "专注完成",
      nextBreakKind
        ? `建议开始${nextBreakKind === "long-break" ? "长休息" : "短休息"}。`
        : isBreak
          ? "可以开始下一轮专注。"
          : "本轮记录已保存。",
    );
    dispatch({
      type: "session/complete",
      sessionId: activeSession.id,
      completedAt,
    });
  }, [
    activeSession,
    notificationPermission,
    state.audioSettings.cueEnabled,
    state.audioSettings.volume,
    state.sessions,
    state.timerSettings,
  ]);

  const submitSessionReview = useCallback(
    (review: SessionReviewSubmit) => {
      if (!pendingReviewSession) return;

      dispatch({
        type: "session/review-submit",
        sessionId: pendingReviewSession.id,
        review: {
          ...review,
          reviewedAt: new Date().toISOString(),
        },
      });

      if (review.nextAction === "break" && state.pendingBreakKind) {
        startBreakSession(state.pendingBreakKind);
      }

      if (review.nextAction === "focus") {
        startSession();
      }
    },
    [
      pendingReviewSession,
      startBreakSession,
      startSession,
      state.pendingBreakKind,
    ],
  );

  const pauseSession = useCallback(() => {
    if (!activeSession) return;
    dispatch({
      type: "session/pause",
      sessionId: activeSession.id,
      pausedAt: new Date().toISOString(),
    });
  }, [activeSession]);

  const resumeSession = useCallback(() => {
    if (!activeSession) return;
    dispatch({
      type: "session/resume",
      sessionId: activeSession.id,
      resumedAt: new Date().toISOString(),
    });
  }, [activeSession]);

  const abandonSession = useCallback(() => {
    if (!activeSession) return;
    dispatch({
      type: "session/abandon",
      sessionId: activeSession.id,
      abandonedAt: new Date().toISOString(),
    });
  }, [activeSession]);

  function moveSelected(delta: { x: number; z: number }) {
    if (!selectedBuilding) return;
    dispatch({
      type: "building/move",
      buildingId: selectedBuilding.id,
      delta,
    });
  }

  function exportData() {
    const blob = new Blob([serializeExportPayload(state)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `叠城番茄钟-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file: File) {
    try {
      const text = await file.text();
      const importedState = parseImportedState(text);
      dispatch({ type: "state/replace", state: importedState });
      setImportMessage("导入成功，城市数据已经恢复。");
    } catch {
      setImportMessage("导入失败，请选择叠城番茄钟导出的 JSON 文件。");
    }
  }

  return (
    <>
      <Shell
        onOpenArchive={() => setIsArchiveOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        left={
          <section className="stack">
            <div className="panel-heading">
              <span className="panel-kicker">今日建设清单</span>
              <h2>今日任务</h2>
            </div>
            <TaskEditor onCreateTask={createTask} />
            <TaskList
              tasks={state.tasks}
              activeTaskId={state.activeTaskId}
              lockedTaskIds={lockedTaskIds}
              onSelectTask={(taskId) =>
                dispatch({ type: "task/select", taskId })
              }
              onDeleteTask={(taskId) =>
                dispatch({ type: "task/delete", taskId })
              }
            />
          </section>
        }
        center={
          <section className="city-stack">
            <CityScene
              city={visibleCity}
              selectedBuildingId={selectedBuilding?.id ?? null}
              onSelectBuilding={(buildingId) =>
                dispatch({ type: "building/select", buildingId })
              }
              onSetBuildingPosition={(buildingId, position) =>
                dispatch({
                  type: "building/set-position",
                  buildingId,
                  position,
                })
              }
              onCommitBuildingPosition={(
                buildingId,
                position,
                previousPosition,
              ) =>
                dispatch({
                  type: "building/commit-placement",
                  buildingId,
                  position,
                  previousPosition,
                })
              }
            />
            <FocusReviewPanel review={focusReview} />
          </section>
        }
        right={
          <section className="stack">
            <TimerPanel
              activeTask={activeTask}
              activeSession={activeSession}
              timerMode={state.timerMode}
              timerSettings={state.timerSettings}
              onStart={startSession}
              onTick={tickSession}
              onComplete={completeSession}
              onPause={pauseSession}
              onResume={resumeSession}
              onAbandon={abandonSession}
              onStartImmersion={startImmersionSession}
              onStartBreak={startBreakSession}
              pendingBreakKind={state.pendingBreakKind}
              notificationPermission={notificationPermission}
              onRequestNotifications={requestNotifications}
              onUpdateTimerSettings={(settings) =>
                dispatch({
                  type: "timer/settings-update",
                  settings,
                })
              }
              todayStats={todayFocusStats}
              todayBuildingCount={todayBuildingCount}
              suggestedBreakKind={suggestedBreakKind}
            />
            <AudioControlPanel
              audioSettings={state.audioSettings}
              onUpdateAudioSettings={updateAudioSettings}
            />
            <section className="build-panel">
              <div className="panel-heading">
                <span className="panel-kicker">成长结算</span>
                <h2>今日建设</h2>
              </div>
              <div className="metric-grid">
                <div>
                  <span>总建筑</span>
                  <strong>{visibleBuildings.length}</strong>
                </div>
                <div>
                  <span>可升级基础</span>
                  <strong>{availableForUpgrade}</strong>
                </div>
                <div>
                  <span>本次升级</span>
                  <strong>{lastUpgradeCount}</strong>
                </div>
              </div>
              {state.lastRewardMessage ? (
                <p className="reward-message">{state.lastRewardMessage}</p>
              ) : (
                <p className="muted">
                  完成专注会生成基础建筑，出现三座同类基础建筑后可以手动合成。
                </p>
              )}
              {mergeCandidates.length > 0 ? (
                <div className="merge-candidate-list" aria-label="可合成建筑">
                  {mergeCandidates.map((candidate) => (
                    <article className="merge-candidate-item" key={candidate.id}>
                      <div>
                        <strong>{candidate.label}合成候选</strong>
                        <span>
                          {candidate.sourceBuildingIds.length} 座基础建筑 · Lv.2
                        </span>
                      </div>
                      <Button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: "settlement/merge-candidate",
                            sourceBuildingIds: candidate.sourceBuildingIds,
                            mergedAt: new Date().toISOString(),
                          })
                        }
                      >
                        合成
                      </Button>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="muted merge-empty">暂无可合成建筑</p>
              )}
              {state.lastSettlementReport ? (
                <div className="settlement-summary">
                  {state.lastSettlementReport.summaryLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              ) : null}
              <div className="progress-list" aria-label="分类成长进度">
                {progressEntries.map((progress) => (
                  <div className="progress-row" key={progress.category}>
                    <div className="progress-copy">
                      <strong>{progress.label}</strong>
                      <span>{progress.message}</span>
                    </div>
                    <div className="progress-meter">
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            (progress.totalBasicBuildings / 9) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                    <small>
                      {progress.totalBasicBuildings}/9 ·{" "}
                      {tierLabel(progress.unlockedTier)}
                    </small>
                  </div>
                ))}
              </div>
            </section>
            <section className="theme-panel">
              <div className="panel-heading">
                <span className="panel-kicker">主题成长</span>
                <h2>成长主题</h2>
              </div>
              <div className="theme-route-list" aria-label="分类主题成长路线">
                {themeProgressEntries.map((progress) => (
                  <article
                    className="theme-route-card"
                    key={progress.route.category}
                    style={{
                      borderColor: `${progress.route.accentColor}55`,
                      background: `linear-gradient(135deg, ${progress.route.softColor} 0%, rgba(255, 255, 255, 0.94) 62%)`,
                    }}
                  >
                    <div className="theme-route-top">
                      <span
                        className="theme-route-mark"
                        style={{ background: progress.route.accentColor }}
                      >
                        {progress.route.shortName.slice(0, 1)}
                      </span>
                      <div>
                        <strong>{progress.route.title}</strong>
                        <span>{progress.currentStage.title}</span>
                      </div>
                    </div>
                    <p>{progress.route.description}</p>
                    <div className="theme-route-meter">
                      <span
                        style={{
                          width: `${Math.round(
                            progress.stageProgressRatio * 100,
                          )}%`,
                          background: progress.route.accentColor,
                        }}
                      />
                    </div>
                    <small>
                      {progress.totalFocusCount} 次专注 ·{" "}
                      {progress.nextStage
                        ? `还差 ${progress.remainingToNextStage} 次到 ${progress.nextStage.title}`
                        : "主题已达到当前上限"}
                    </small>
                  </article>
                ))}
              </div>
            </section>
            <section className="placement-panel">
              <div className="panel-heading">
                <span className="panel-kicker">自由摆放</span>
                <h2>摆放建筑</h2>
              </div>
              {selectedBuilding ? (
                <>
                  <label className="placement-select">
                    <span>选择建筑</span>
                    <select
                      value={selectedBuilding.id}
                      onChange={(event) =>
                        dispatch({
                          type: "building/select",
                          buildingId: event.target.value,
                        })
                      }
                    >
                      {visibleBuildings.map((building, index) => (
                        <option key={building.id} value={building.id}>
                          {buildingLabel(building, index)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <BuildingList
                    buildings={visibleBuildings}
                    selectedBuildingId={selectedBuilding.id}
                    onSelectBuilding={(buildingId) =>
                      dispatch({
                        type: "building/select",
                        buildingId,
                      })
                    }
                    onDeleteBuilding={(buildingId, mode) =>
                      dispatch({
                        type: "building/delete",
                        buildingId,
                        mode,
                      })
                    }
                  />
                  <div className="placement-pad" aria-label="建筑方向移动">
                    <Button
                      type="button"
                      aria-label="向上移动"
                      onClick={() => moveSelected({ x: 0, z: -PLACEMENT_STEP })}
                    >
                      ↑
                    </Button>
                    <Button
                      type="button"
                      aria-label="向左移动"
                      onClick={() => moveSelected({ x: -PLACEMENT_STEP, z: 0 })}
                    >
                      ←
                    </Button>
                    <Button
                      type="button"
                      aria-label="向右移动"
                      onClick={() => moveSelected({ x: PLACEMENT_STEP, z: 0 })}
                    >
                      →
                    </Button>
                    <Button
                      type="button"
                      aria-label="向下移动"
                      onClick={() => moveSelected({ x: 0, z: PLACEMENT_STEP })}
                    >
                      ↓
                    </Button>
                  </div>
                  <div className="placement-actions">
                    <Button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: "building/rotate",
                          buildingId: selectedBuilding.id,
                          radians: Math.PI / 2,
                        })
                      }
                    >
                      旋转
                    </Button>
                    <Button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: "building/auto-place",
                          buildingId: selectedBuilding.id,
                        })
                      }
                    >
                      自动摆放
                    </Button>
                    <Button
                      type="button"
                      disabled={!state.lastPlacementUndo}
                      onClick={() =>
                        dispatch({ type: "building/undo-placement" })
                      }
                    >
                      撤销摆放
                    </Button>
                    {(selectedBuilding.sourceBuildingIds?.length ?? 0) > 0 ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() =>
                            dispatch({
                              type: "building/delete",
                              buildingId: selectedBuilding.id,
                              mode: "restore-children",
                            })
                          }
                        >
                          拆回子建筑
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() =>
                            dispatch({
                              type: "building/delete",
                              buildingId: selectedBuilding.id,
                              mode: "with-children",
                            })
                          }
                        >
                          删除大建筑和子建筑
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() =>
                          dispatch({
                            type: "building/delete",
                            buildingId: selectedBuilding.id,
                          })
                        }
                      >
                        删除建筑
                      </Button>
                    )}
                  </div>
                  <div className="selected-building-card">
                    <div>
                      <span>当前建筑</span>
                      <strong>
                        {TASK_CATEGORY_LABELS[selectedBuilding.category]} · Lv.
                        {selectedBuilding.level}
                      </strong>
                    </div>
                    <div>
                      <span>来源任务</span>
                      <strong>
                        {selectedBuildingSourceTitles.length > 0
                          ? selectedBuildingSourceTitles.join("、")
                          : `已记录 ${selectedBuilding.sourceRewardIds.length} 次专注`}
                      </strong>
                    </div>
                    <div>
                      <span>位置</span>
                      <strong>
                        X {selectedBuilding.position.x.toFixed(2)} · Z{" "}
                        {selectedBuilding.position.z.toFixed(2)}
                      </strong>
                    </div>
                    {(selectedBuilding.sourceBuildingIds?.length ?? 0) > 0 ? (
                      <div>
                        <span>子建筑</span>
                        <strong>
                          {selectedBuilding.sourceBuildingIds?.length ?? 0} 座
                        </strong>
                      </div>
                    ) : null}
                  </div>
                </>
              ) : (
                <p className="muted">完成一次专注后，就可以调整建筑位置。</p>
              )}
            </section>
            <section className="data-panel">
              <div className="panel-heading">
                <span className="panel-kicker">离线保存</span>
                <h2>本地数据</h2>
              </div>
              <div className="data-actions">
                <Button type="button" onClick={exportData}>
                  导出数据
                </Button>
                <label className="import-button">
                  导入数据
                  <input
                    type="file"
                    accept="application/json"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void importData(file);
                    }}
                  />
                </label>
              </div>
              {importMessage ? <p className="muted">{importMessage}</p> : null}
            </section>
          </section>
        }
      />
      {pendingReviewSession ? (
        <SessionReviewModal
          session={pendingReviewSession}
          taskTitle={pendingReviewTask?.title ?? "已删除任务"}
          generatedBuildingLabel={pendingReviewBuildingLabel}
          pendingBreakKind={state.pendingBreakKind}
          onSubmit={submitSessionReview}
        />
      ) : null}
      <CityArchiveDrawer
        open={isArchiveOpen}
        archive={cityArchive}
        weekFocusMinutes={focusReview.week.focusMinutes}
        reviewCompletionRatio={focusReview.insights.reviewCompletionRatio}
        onClose={() => setIsArchiveOpen(false)}
        onExportData={exportData}
      />
      <SettingsDrawer
        open={isSettingsOpen}
        timerSettings={state.timerSettings}
        audioSettings={state.audioSettings}
        defaultTimerSettings={DEFAULT_TIMER_SETTINGS}
        notificationPermission={notificationPermission}
        suggestedBreakKind={suggestedBreakKind}
        onClose={() => setIsSettingsOpen(false)}
        onRequestNotifications={requestNotifications}
        onUpdateTimerSettings={(settings) =>
          dispatch({
            type: "timer/settings-update",
            settings,
          })
        }
        onUpdateAudioSettings={updateAudioSettings}
        onResetTimerSettings={() =>
          dispatch({
            type: "timer/settings-update",
            settings: DEFAULT_TIMER_SETTINGS,
          })
        }
      />
      <Toast message={state.lastRewardMessage} />
    </>
  );
}

import { describe, expect, it } from "vitest";
import { seedState } from "../app/seedState";
import { DEFAULT_TIMER_SETTINGS } from "../timer/timerEngine";
import { parseImportedState, serializeExportPayload } from "./exportImport";

describe("exportImport", () => {
  it("round-trips app state", () => {
    const text = serializeExportPayload(seedState);
    expect(parseImportedState(text)).toEqual(seedState);
  });

  it("adds defaults for older exported state without V0.2 fields", () => {
    const legacyState = {
      ...seedState,
      city: {
        buildings: [],
        nextSlotIndex: 0,
      },
    };
    const text = JSON.stringify({
      version: 1,
      exportedAt: "2026-07-02T22:00:00.000Z",
      appName: "叠城番茄钟",
      state: legacyState,
    });

    expect(parseImportedState(text)).toMatchObject({
      city: {
        lastUpgradeBuildingIds: [],
      },
      timerSettings: DEFAULT_TIMER_SETTINGS,
      audioSettings: {
        selectedTrackId: "ambient-1",
        volume: 0.42,
        musicEnabled: false,
        cueEnabled: true,
      },
      lastSettlementReport: null,
    });
  });

  it("round-trips audio settings", () => {
    const state = {
      ...seedState,
      audioSettings: {
        selectedTrackId: "ambient-5",
        volume: 0.65,
        musicEnabled: false,
        cueEnabled: false,
      },
    };

    const text = serializeExportPayload(state);

    expect(parseImportedState(text).audioSettings).toEqual({
      selectedTrackId: "ambient-5",
      volume: 0.65,
      musicEnabled: false,
      cueEnabled: false,
    });
  });

  it("preserves hidden merged child buildings during import", () => {
    const text = JSON.stringify({
      version: 1,
      exportedAt: "2026-07-02T22:00:00.000Z",
      appName: "叠城番茄钟",
      state: {
        ...seedState,
        city: {
          nextSlotIndex: 2,
          lastUpgradeBuildingIds: ["upgrade-1"],
          buildings: [
            {
              id: "building-1",
              buildingKey: "study-book-house",
              category: "study",
              level: 1,
              position: { x: 0, y: 0, z: 0 },
              rotationY: 0,
              scale: 1,
              createdAt: "2026-07-02T09:00:00.000Z",
              sourceRewardIds: ["reward-1"],
              mergedIntoBuildingId: "upgrade-1",
            },
            {
              id: "upgrade-1",
              buildingKey: "study-academy-street",
              category: "study",
              level: 2,
              position: { x: 0, y: 0, z: 0 },
              rotationY: 0,
              scale: 1.16,
              createdAt: "2026-07-02T22:00:00.000Z",
              sourceRewardIds: ["reward-1", "reward-2", "reward-3"],
              sourceBuildingIds: ["building-1"],
            },
          ],
        },
      },
    });

    expect(parseImportedState(text).city.buildings).toEqual([
      expect.objectContaining({
        id: "building-1",
        mergedIntoBuildingId: "upgrade-1",
      }),
      expect.objectContaining({ id: "upgrade-1" }),
    ]);
  });

  it("rejects invalid payloads", () => {
    expect(() => parseImportedState("{}")).toThrow("导入文件格式不正确。");
  });
});

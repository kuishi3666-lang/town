import { describe, expect, it } from "vitest";
import {
  BUILDING_MODEL_ASSETS,
  BUILDING_MODEL_URLS,
} from "./buildingModelAssets";

describe("BUILDING_MODEL_URLS", () => {
  it("maps all six basic reward building keys to refined GLB models", () => {
    expect(BUILDING_MODEL_URLS).toMatchObject({
      "study-book-house": expect.stringContaining(
        "Meshy_AI__0704154219_texture.preview.glb",
      ),
      "green-tree": expect.stringContaining("mill.glb"),
      workshop: expect.stringContaining("blacksmith.glb"),
      bookshop: expect.stringContaining("fantasy_inn.glb"),
      "quiet-garden": expect.stringContaining("gazebo.glb"),
      "color-house": expect.stringContaining("bell_tower.glb"),
    });
  });

  it("also maps upgraded district keys so merged buildings do not fall back to primitives", () => {
    expect(BUILDING_MODEL_URLS).toMatchObject({
      "study-academy-street": expect.stringContaining("fantasy_house_c.glb"),
      "workshop-district": expect.stringContaining("blacksmith.glb"),
      "eco-park": expect.stringContaining("fantasy_sawmill.glb"),
      "culture-street": expect.stringContaining("fantasy_inn.glb"),
      "quiet-court": expect.stringContaining("gazebo.glb"),
      "custom-district": expect.stringContaining("bell_tower.glb"),
    });
  });

  it("keeps model source and display scale metadata with every refined asset", () => {
    Object.values(BUILDING_MODEL_ASSETS).forEach((asset) => {
      expect(asset.author).toBeTruthy();
      expect(asset.license).toBeTruthy();
      expect(asset.sourceUrl).toBeTruthy();
      expect(asset.displayScale).toBeGreaterThan(0);
      expect(asset.displayScale).toBeLessThanOrEqual(1.2);
    });
  });

  it("uses the Meshy model for the initial study building", () => {
    expect(BUILDING_MODEL_ASSETS["study-book-house"]).toMatchObject({
      id: "meshy-study-initial-0704154219",
      label: "Study Initial Meshy Model",
    });
  });
});

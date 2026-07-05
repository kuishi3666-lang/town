import { describe, expect, it } from "vitest";
import { EXTERNAL_DECOR_ASSETS } from "./externalDecorAssets";

describe("EXTERNAL_DECOR_ASSETS", () => {
  it("documents archived CC0 Quaternius GLB assets kept as candidate decor", () => {
    expect(EXTERNAL_DECOR_ASSETS).toHaveLength(6);

    for (const asset of EXTERNAL_DECOR_ASSETS) {
      expect(asset.url).toMatch(/\.glb(\?|$)/);
      expect(asset.license).toBe("CC0-1.0");
      expect(asset.author).toBe("Quaternius");
      expect(asset.sourceUrl).toContain("poly.pizza");
    }
  });
});

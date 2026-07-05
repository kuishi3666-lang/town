import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const modelOutputDir = path.join(projectRoot, "src", "assets", "models");

const expectedModelFiles = [
  "study_book_house.glb",
  "exercise_tree.glb",
  "workshop.glb",
  "bookshop.glb",
  "quiet_garden.glb",
  "color_house.glb",
];

function readGlbJson(filePath) {
  const buffer = readFileSync(filePath);
  expect(buffer.toString("utf8", 0, 4)).toBe("glTF");

  const jsonLength = buffer.readUInt32LE(12);
  const jsonType = buffer.toString("utf8", 16, 20);
  expect(jsonType).toBe("JSON");

  return JSON.parse(buffer.toString("utf8", 20, 20 + jsonLength));
}

function collectNodeNames(gltf) {
  return (gltf.nodes ?? []).map((node) => node.name ?? "").join(" ");
}

describe("prototype GLB generator", () => {
  test("generates clean-room coastal town models with reusable visual markers", () => {
    execFileSync("node", ["scripts/generate-prototype-glb-models.mjs"], {
      cwd: projectRoot,
      stdio: "pipe",
    });

    for (const modelFile of expectedModelFiles) {
      const gltf = readGlbJson(path.join(modelOutputDir, modelFile));
      const nodeNames = collectNodeNames(gltf);

      expect(nodeNames).toContain("warm_tile_roof");
      expect(nodeNames).toContain("cream_wall");
      expect(nodeNames).toContain("cyan_window");
      expect(nodeNames).toContain("stone_quay_base");
      expect(nodeNames).toContain("pastel_town_trim");
    }
  });
});

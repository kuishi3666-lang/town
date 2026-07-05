import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const modelOutputDir = path.join(projectRoot, "src", "assets", "models");
const soundOutputDir = path.join(projectRoot, "src", "assets", "sounds");

if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class NodeFileReader {
    result = null;
    onloadend = null;
    onerror = null;

    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buffer) => {
          this.result = buffer;
          this.onloadend?.({ target: this });
        })
        .catch((error) => {
          this.onerror?.(error);
        });
    }
  };
}

const PALETTE = {
  creamWall: "#fff8e9",
  warmWall: "#ffd0bb",
  coralWall: "#f79aad",
  aquaWall: "#91e5dd",
  lilacWall: "#e2c5ff",
  mintWall: "#bbebd2",
  warmRoof: "#ffc56d",
  roofEdge: "#ff7f92",
  cyanWindow: "#68d9ff",
  windowFrame: "#ffffff",
  trimPink: "#ff95bd",
  trimCream: "#fff0c7",
  stone: "#cfd5cf",
  stoneDark: "#8ea0a4",
  wood: "#90613c",
  leaf: "#77c98b",
  leafDark: "#3f976c",
  gold: "#ffd76a",
};

function material(color, roughness = 0.82) {
  return new MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    flatShading: true,
  });
}

function mesh(name, geometry, mat, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const item = new Mesh(geometry, mat);
  item.name = name;
  item.position.set(...position);
  item.rotation.set(...rotation);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
}

function createHipRoof(width, depth, height) {
  const hw = width / 2;
  const hd = depth / 2;
  const vertices = new Float32Array([
    -hw, 0, -hd,
    hw, 0, -hd,
    hw, 0, hd,
    -hw, 0, hd,
    0, height, 0,
  ]);
  const indices = [
    0, 1, 4,
    1, 2, 4,
    2, 3, 4,
    3, 0, 4,
    0, 3, 2,
    0, 2, 1,
  ];
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createGableRoof(width, depth, height) {
  const hw = width / 2;
  const hd = depth / 2;
  const vertices = new Float32Array([
    -hw, 0, -hd,
    hw, 0, -hd,
    hw, 0, hd,
    -hw, 0, hd,
    -hw, height, 0,
    hw, height, 0,
  ]);
  const indices = [
    0, 2, 1,
    0, 3, 2,
    0, 1, 5,
    0, 5, 4,
    3, 5, 2,
    3, 4, 5,
    0, 4, 3,
    1, 2, 5,
  ];
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addCoastalBase(model, width = 1.18, depth = 1.08) {
  const matStone = material(PALETTE.stone, 0.9);
  const matStoneDark = material(PALETTE.stoneDark, 0.92);
  const matFoam = material("#eafcff", 0.48);

  model.add(mesh("stone_quay_base", new BoxGeometry(width, 0.16, depth), matStone, [0, 0.08, 0]));
  model.add(mesh("stone_quay_base_shadow", new BoxGeometry(width * 0.92, 0.08, depth * 0.9), matStoneDark, [0, 0.015, 0]));

  const blocks = [
    [-width * 0.34, 0, depth / 2 + 0.012],
    [0, 0, depth / 2 + 0.012],
    [width * 0.34, 0, depth / 2 + 0.012],
  ];
  blocks.forEach(([x, y, z], index) => {
    model.add(mesh(`stone_quay_base_block_${index}`, new BoxGeometry(0.26, 0.07, 0.035), matStoneDark, [x, 0.13 + y, z]));
  });

  model.add(mesh("stone_quay_base_foam_lip", new BoxGeometry(width * 1.05, 0.025, 0.055), matFoam, [0, 0.03, depth / 2 + 0.055]));
}

function addCreamWall(model, name, size, position, color = PALETTE.creamWall) {
  model.add(mesh(name, new BoxGeometry(...size), material(color, 0.86), position));
}

function addTrim(model, name, size, position, color = PALETTE.trimPink) {
  model.add(mesh(name, new BoxGeometry(...size), material(color, 0.78), position));
}

function addWindow(model, name, position, size = [0.16, 0.2, 0.032]) {
  const matGlass = material(PALETTE.cyanWindow, 0.46);
  matGlass.emissive.set(PALETTE.cyanWindow);
  matGlass.emissiveIntensity = 0.16;
  const matFrame = material(PALETTE.windowFrame, 0.7);

  model.add(mesh(name, new BoxGeometry(...size), matGlass, position));
  model.add(mesh(`${name}_frame_vertical`, new BoxGeometry(0.022, size[1] * 1.05, size[2] + 0.006), matFrame, [position[0], position[1], position[2] + 0.003]));
  model.add(mesh(`${name}_frame_horizontal`, new BoxGeometry(size[0] * 1.05, 0.022, size[2] + 0.006), matFrame, [position[0], position[1], position[2] + 0.006]));
}

function addDoor(model, position = [0, 0.34, 0.48]) {
  model.add(mesh("arched_wood_door", new BoxGeometry(0.23, 0.36, 0.04), material(PALETTE.wood, 0.76), position));
  model.add(mesh("arched_wood_door_knob", new SphereGeometry(0.022, 8, 6), material(PALETTE.gold, 0.64), [position[0] + 0.07, position[1] + 0.02, position[2] + 0.028]));
}

function addWarmRoof(model, name, width, depth, height, position, rotationY = 0) {
  const roof = mesh(name, createGableRoof(width, depth, height), material(PALETTE.warmRoof, 0.72), position, [0, rotationY, 0]);
  model.add(roof);
  model.add(mesh(`${name}_pink_ridge`, new BoxGeometry(width * 0.82, 0.045, 0.055), material(PALETTE.roofEdge, 0.72), [position[0], position[1] + height * 0.96, position[2]], [0, rotationY, 0]));

  [-0.24, -0.08, 0.08, 0.24].forEach((offset, index) => {
    model.add(mesh(`${name}_tile_line_${index}`, new BoxGeometry(width * 0.74, 0.018, 0.028), material("#ffdd8f", 0.76), [position[0], position[1] + 0.06 + index * 0.055, position[2] + offset], [0, rotationY, 0]));
  });
}

function addBalcony(model, z = 0.58, y = 0.68) {
  const matWood = material(PALETTE.wood, 0.76);
  const matTrim = material(PALETTE.trimPink, 0.74);

  model.add(mesh("pastel_town_trim_balcony_floor", new BoxGeometry(0.62, 0.055, 0.18), matTrim, [0, y, z]));
  [-0.24, 0, 0.24].forEach((x, index) => {
    model.add(mesh(`pastel_town_trim_balcony_post_${index}`, new BoxGeometry(0.035, 0.2, 0.035), matWood, [x, y + 0.11, z + 0.055]));
  });
  model.add(mesh("pastel_town_trim_balcony_rail", new BoxGeometry(0.62, 0.035, 0.035), matWood, [0, y + 0.22, z + 0.055]));
}

function addTower(model, x, z, color = PALETTE.creamWall, height = 1.0) {
  const y = 0.18 + height / 2;
  model.add(mesh("cream_wall_tower", new CylinderGeometry(0.25, 0.28, height, 14), material(color, 0.86), [x, y, z]));
  addWarmRoof(model, "warm_tile_roof_tower", 0.58, 0.58, 0.34, [x, 0.18 + height, z], Math.PI / 4);
  addWindow(model, "cyan_window_tower", [x, 0.72, z + 0.255], [0.1, 0.15, 0.028]);
  addTrim(model, "pastel_town_trim_tower_ring", [0.48, 0.045, 0.045], [x, 0.36, z + 0.25]);
}

function addChimney(model, x = 0.34, z = -0.2) {
  model.add(mesh("pastel_town_trim_chimney", new BoxGeometry(0.15, 0.36, 0.15), material(PALETTE.roofEdge, 0.78), [x, 1.24, z]));
}

function addFacade(model, {
  wallColor = PALETTE.creamWall,
  accentColor = PALETTE.warmWall,
  width = 0.88,
  depth = 0.82,
  height = 0.72,
  roofWidth = 1.06,
  roofDepth = 1.0,
  roofHeight = 0.42,
} = {}) {
  addCoastalBase(model);
  addCreamWall(model, "cream_wall_main", [width, height, depth], [0, 0.18 + height / 2, 0], wallColor);
  addCreamWall(model, "cream_wall_accent_side", [0.28, height * 0.76, depth * 0.82], [width / 2 - 0.08, 0.18 + height * 0.38, -0.05], accentColor);
  addWarmRoof(model, "warm_tile_roof_main", roofWidth, roofDepth, roofHeight, [0, 0.18 + height, 0]);
  addTrim(model, "pastel_town_trim_front_band", [width + 0.08, 0.055, 0.045], [0, 0.28, depth / 2 + 0.027]);
  addTrim(model, "pastel_town_trim_roof_edge", [roofWidth * 0.96, 0.055, 0.055], [0, 0.18 + height + 0.04, roofDepth / 2 - 0.03], PALETTE.roofEdge);
  addWindow(model, "cyan_window_front_left", [-0.25, 0.58, depth / 2 + 0.032]);
  addWindow(model, "cyan_window_front_right", [0.25, 0.58, depth / 2 + 0.032]);
  addWindow(model, "cyan_window_attic", [0, 0.82, depth / 2 + 0.034], [0.12, 0.14, 0.03]);
  addDoor(model, [0, 0.36, depth / 2 + 0.035]);
}

function createStudyBookHouse() {
  const model = new Group();
  model.name = "study_book_house";

  addFacade(model, {
    wallColor: PALETTE.creamWall,
    accentColor: "#ffe3a6",
    height: 0.78,
    roofHeight: 0.44,
  });
  addTower(model, -0.48, -0.22, "#fff3ca", 1.08);
  addBalcony(model, 0.56, 0.7);
  addChimney(model, 0.34, -0.24);

  const book = new Group();
  book.name = "open_book_reward_detail";
  book.position.set(0, 0.16, 0.62);
  book.rotation.set(-0.2, 0, 0);
  book.add(mesh("book_left_page", new BoxGeometry(0.18, 0.035, 0.24), material("#fff7d5", 0.7), [-0.095, 0, 0]));
  book.add(mesh("book_right_page", new BoxGeometry(0.18, 0.035, 0.24), material("#fff1b8", 0.7), [0.095, 0, 0]));
  book.add(mesh("book_spine", new BoxGeometry(0.035, 0.045, 0.26), material(PALETTE.trimPink, 0.76), [0, 0.006, 0]));
  model.add(book);

  return model;
}

function createExerciseTree() {
  const model = new Group();
  model.name = "exercise_tree";

  addFacade(model, {
    wallColor: PALETTE.creamWall,
    accentColor: PALETTE.mintWall,
    width: 0.72,
    depth: 0.72,
    height: 0.54,
    roofWidth: 0.88,
    roofDepth: 0.82,
    roofHeight: 0.34,
  });
  model.add(mesh("training_tree_trunk", new CylinderGeometry(0.12, 0.16, 0.74, 7), material(PALETTE.wood, 0.78), [-0.42, 0.52, -0.2]));
  model.add(mesh("training_tree_leaf_main", new IcosahedronGeometry(0.42, 1), material(PALETTE.leaf, 0.78), [-0.42, 1.0, -0.2]));
  model.add(mesh("training_tree_leaf_dark", new IcosahedronGeometry(0.24, 1), material(PALETTE.leafDark, 0.78), [-0.12, 0.88, -0.3]));
  model.add(mesh("pastel_town_trim_jump_rope", new TorusGeometry(0.28, 0.018, 8, 32), material(PALETTE.trimPink, 0.72), [0.38, 0.23, 0.36], [Math.PI / 2, 0, 0.2]));
  model.add(mesh("eco_bench_seat", new BoxGeometry(0.46, 0.1, 0.14), material(PALETTE.wood, 0.76), [0.42, 0.26, -0.34], [0, 0.2, 0]));

  return model;
}

function createWorkshop() {
  const model = new Group();
  model.name = "workshop";

  addFacade(model, {
    wallColor: "#ffe2d4",
    accentColor: PALETTE.coralWall,
    width: 0.94,
    height: 0.72,
  });
  addChimney(model, 0.36, -0.18);
  model.add(mesh("workshop_tool_sign", new BoxGeometry(0.44, 0.09, 0.045), material("#78b6d6", 0.76), [0, 0.78, 0.47]));
  model.add(mesh("workshop_crate", new BoxGeometry(0.2, 0.16, 0.2), material(PALETTE.wood, 0.76), [-0.48, 0.21, 0.35], [0, 0.35, 0]));
  model.add(mesh("workshop_round_pipe", new CylinderGeometry(0.055, 0.065, 0.4, 8), material("#91aab0", 0.7), [0.42, 1.15, -0.16]));

  return model;
}

function createBookshop() {
  const model = new Group();
  model.name = "bookshop";

  addFacade(model, {
    wallColor: PALETTE.creamWall,
    accentColor: PALETTE.lilacWall,
    height: 0.76,
  });
  addBalcony(model, 0.58, 0.66);
  model.add(mesh("bookshop_canvas_awning", new BoxGeometry(0.68, 0.08, 0.16), material(PALETTE.gold, 0.76), [-0.04, 0.78, 0.52], [0.15, 0, 0]));
  model.add(mesh("bookshop_book_stack_blue", new BoxGeometry(0.1, 0.28, 0.18), material("#4f8bd6", 0.78), [-0.5, 0.23, 0.28], [0, 0.35, 0]));
  model.add(mesh("bookshop_book_stack_gold", new BoxGeometry(0.1, 0.22, 0.18), material(PALETTE.gold, 0.78), [-0.39, 0.2, 0.31], [0, 0.35, 0]));
  model.add(mesh("bookshop_round_sign", new CylinderGeometry(0.12, 0.12, 0.035, 14), material(PALETTE.trimCream, 0.78), [0.0, 0.91, 0.49], [Math.PI / 2, 0, 0]));

  return model;
}

function createQuietGarden() {
  const model = new Group();
  model.name = "quiet_garden";

  addCoastalBase(model, 1.24, 1.16);
  addCreamWall(model, "cream_wall_garden_pavilion", [0.58, 0.46, 0.58], [0, 0.41, -0.08], PALETTE.creamWall);
  addWarmRoof(model, "warm_tile_roof_garden_pavilion", 0.82, 0.82, 0.34, [0, 0.64, -0.08], Math.PI / 4);
  addTrim(model, "pastel_town_trim_garden_wall", [1.0, 0.08, 0.08], [0, 0.25, 0.44], PALETTE.trimPink);
  addWindow(model, "cyan_window_garden_front", [0, 0.44, 0.225], [0.14, 0.16, 0.03]);
  model.add(mesh("garden_pond_cyan", new CylinderGeometry(0.24, 0.26, 0.035, 18), material("#bde9ed", 0.54), [-0.25, 0.2, 0.18]));
  model.add(mesh("garden_bench", new BoxGeometry(0.42, 0.1, 0.14), material(PALETTE.wood, 0.76), [0.32, 0.28, -0.32], [0, 0.35, 0.12]));
  model.add(mesh("garden_shrub", new IcosahedronGeometry(0.18, 1), material(PALETTE.leaf, 0.76), [0.42, 0.34, 0.24]));
  model.add(mesh("garden_flower", new SphereGeometry(0.075, 12, 8), material(PALETTE.coralWall, 0.72), [0.05, 0.31, 0.42]));

  return model;
}

function createColorHouse() {
  const model = new Group();
  model.name = "color_house";

  addFacade(model, {
    wallColor: PALETTE.creamWall,
    accentColor: PALETTE.coralWall,
    width: 0.78,
    height: 0.72,
  });
  addCreamWall(model, "cream_wall_aqua_stack", [0.34, 0.58, 0.68], [0.42, 0.47, -0.04], PALETTE.aquaWall);
  addTower(model, -0.46, -0.12, PALETTE.coralWall, 0.96);
  model.add(mesh("color_house_flag_pole", new CylinderGeometry(0.015, 0.015, 0.34, 6), material(PALETTE.wood, 0.74), [0.28, 1.17, 0.04]));
  model.add(mesh("color_house_flag", new ConeGeometry(0.12, 0.18, 3), material(PALETTE.gold, 0.72), [0.36, 1.28, 0.04], [0, 0, -0.3]));

  return model;
}

function exportGlb(scene) {
  const exporter = new GLTFExporter();
  return new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(Buffer.from(result));
        } else {
          reject(new Error("Expected GLB ArrayBuffer, got JSON glTF."));
        }
      },
      reject,
      { binary: true },
    );
  });
}

async function writeModel(filename, scene) {
  const bytes = await exportGlb(scene);
  const outPath = path.join(modelOutputDir, filename);
  await writeFile(outPath, bytes);
  console.log(`${filename} ${bytes.length} bytes`);
}

function createToneWav({
  durationSeconds,
  frequencies,
  volume = 0.24,
}) {
  const sampleRate = 44100;
  const samples = Math.floor(sampleRate * durationSeconds);
  const dataBytes = samples * 2;
  const buffer = Buffer.alloc(44 + dataBytes);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataBytes, 40);

  for (let index = 0; index < samples; index += 1) {
    const t = index / sampleRate;
    const envelope = Math.sin(Math.PI * Math.min(1, t / durationSeconds));
    const tone = frequencies.reduce(
      (sum, frequency, frequencyIndex) =>
        sum +
        Math.sin(Math.PI * 2 * frequency * t) *
          (frequencyIndex === 0 ? 1 : 0.45),
      0,
    );
    const sample = Math.max(
      -1,
      Math.min(1, tone * volume * envelope / frequencies.length),
    );
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + index * 2);
  }

  return buffer;
}

async function writeSound(filename, options) {
  const bytes = createToneWav(options);
  const outPath = path.join(soundOutputDir, filename);
  await writeFile(outPath, bytes);
  console.log(`${filename} ${bytes.length} bytes`);
}

await mkdir(modelOutputDir, { recursive: true });
await mkdir(soundOutputDir, { recursive: true });
await writeModel("study_book_house.glb", createStudyBookHouse());
await writeModel("exercise_tree.glb", createExerciseTree());
await writeModel("workshop.glb", createWorkshop());
await writeModel("bookshop.glb", createBookshop());
await writeModel("quiet_garden.glb", createQuietGarden());
await writeModel("color_house.glb", createColorHouse());
await writeSound("building_pop.wav", {
  durationSeconds: 0.28,
  frequencies: [520, 780],
  volume: 0.32,
});
await writeSound("upgrade.wav", {
  durationSeconds: 0.48,
  frequencies: [392, 588, 784],
  volume: 0.28,
});

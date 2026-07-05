import bellTowerModelUrl from "../assets/external-glb/quaternius-medieval-village/bell_tower.glb?url";
import blacksmithModelUrl from "../assets/external-glb/quaternius-medieval-village/blacksmith.glb?url";
import fantasyHouseCModelUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_house_c.glb?url";
import fantasyInnModelUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_inn.glb?url";
import fantasySawmillModelUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_sawmill.glb?url";
import gazeboModelUrl from "../assets/external-glb/quaternius-medieval-village/gazebo.glb?url";
import millModelUrl from "../assets/external-glb/quaternius-medieval-village/mill.glb?url";
import meshyStudyInitialModelUrl from "../assets/models/Meshy_AI__0704154219_texture.preview.glb?url";

export type BuildingModelAsset = {
  id: string;
  label: string;
  url: string;
  author: string;
  license: string;
  sourceUrl: string;
  displayScale: number;
  displayOffset: [number, number, number];
};

const QUATERNIUS_MEDIEVAL_VILLAGE_URL =
  "https://poly.pizza/bundle/Medieval-Village-Pack-NsHhjhlrfY";

export const BUILDING_MODEL_ASSETS: Record<string, BuildingModelAsset> = {
  "study-book-house": {
    id: "meshy-study-initial-0704154219",
    label: "Study Initial Meshy Model",
    url: meshyStudyInitialModelUrl,
    author: "Meshy",
    license: "User-provided",
    sourceUrl: "local:Meshy_AI__0704154219_texture.preview.glb",
    displayScale: 0.72,
    displayOffset: [0, 0.61, 0],
  },
  "green-tree": {
    id: "quaternius-mill",
    label: "Mill",
    url: millModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.34,
    displayOffset: [0, 0, -0.01],
  },
  workshop: {
    id: "quaternius-blacksmith",
    label: "Blacksmith",
    url: blacksmithModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.38,
    displayOffset: [0.24, 0, 0.01],
  },
  bookshop: {
    id: "quaternius-fantasy-inn",
    label: "Fantasy Inn",
    url: fantasyInnModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.38,
    displayOffset: [0, 0, 0],
  },
  "quiet-garden": {
    id: "quaternius-gazebo",
    label: "Gazebo",
    url: gazeboModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.98,
    displayOffset: [0.01, 0, -0.01],
  },
  "color-house": {
    id: "quaternius-bell-tower",
    label: "Bell Tower",
    url: bellTowerModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.43,
    displayOffset: [0, 0, 0],
  },
  "study-academy-street": {
    id: "quaternius-fantasy-house-c",
    label: "Fantasy House C",
    url: fantasyHouseCModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.5,
    displayOffset: [0.01, 0, 0.18],
  },
  "workshop-district": {
    id: "quaternius-blacksmith-district",
    label: "Blacksmith District",
    url: blacksmithModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.43,
    displayOffset: [0.27, 0, 0.01],
  },
  "eco-park": {
    id: "quaternius-fantasy-sawmill",
    label: "Fantasy Sawmill",
    url: fantasySawmillModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.38,
    displayOffset: [-0.33, 0, 0],
  },
  "culture-street": {
    id: "quaternius-fantasy-inn-district",
    label: "Fantasy Inn District",
    url: fantasyInnModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.43,
    displayOffset: [0, 0, 0],
  },
  "quiet-court": {
    id: "quaternius-gazebo-court",
    label: "Gazebo Court",
    url: gazeboModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 1.08,
    displayOffset: [0.01, 0, -0.01],
  },
  "custom-district": {
    id: "quaternius-bell-tower-district",
    label: "Bell Tower District",
    url: bellTowerModelUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
    displayScale: 0.5,
    displayOffset: [0, 0, 0],
  },
};

export const BUILDING_MODEL_URLS = Object.fromEntries(
  Object.entries(BUILDING_MODEL_ASSETS).map(([buildingKey, asset]) => [
    buildingKey,
    asset.url,
  ]),
) as Record<string, string>;

export function getBuildingModelAsset(buildingKey: string) {
  return BUILDING_MODEL_ASSETS[buildingKey];
}

export function getBuildingModelUrl(buildingKey: string) {
  return BUILDING_MODEL_URLS[buildingKey];
}

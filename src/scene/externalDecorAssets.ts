import fantasyBarracksUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_barracks.glb?url";
import fantasyHouseAUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_house_a.glb?url";
import fantasyHouseCUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_house_c.glb?url";
import fantasySawmillUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_sawmill.glb?url";
import fantasyStableUrl from "../assets/external-glb/quaternius-medieval-village/fantasy_stable.glb?url";
import wellUrl from "../assets/external-glb/quaternius-medieval-village/well.glb?url";

export type ExternalDecorAsset = {
  id: string;
  label: string;
  url: string;
  author: "Quaternius";
  license: "CC0-1.0";
  sourceUrl: string;
};

const QUATERNIUS_MEDIEVAL_VILLAGE_URL =
  "https://poly.pizza/bundle/Medieval-Village-Pack-NsHhjhlrfY";

export const EXTERNAL_DECOR_ASSETS: ExternalDecorAsset[] = [
  {
    id: "quaternius-medieval-well",
    label: "Medieval Village well",
    url: wellUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
  {
    id: "quaternius-fantasy-house-a",
    label: "Medieval Village small house",
    url: fantasyHouseAUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
  {
    id: "quaternius-fantasy-barracks",
    label: "Medieval Village barracks",
    url: fantasyBarracksUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
  {
    id: "quaternius-fantasy-stable",
    label: "Medieval Village stable",
    url: fantasyStableUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
  {
    id: "quaternius-fantasy-sawmill",
    label: "Medieval Village sawmill",
    url: fantasySawmillUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
  {
    id: "quaternius-fantasy-house-c",
    label: "Medieval Village tower house",
    url: fantasyHouseCUrl,
    author: "Quaternius",
    license: "CC0-1.0",
    sourceUrl: QUATERNIUS_MEDIEVAL_VILLAGE_URL,
  },
];

export function getExternalDecorAsset(assetId: string) {
  return EXTERNAL_DECOR_ASSETS.find((asset) => asset.id === assetId);
}

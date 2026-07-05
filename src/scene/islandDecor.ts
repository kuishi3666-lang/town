export type IslandTreeProp = {
  kind: "tree";
  position: [number, number, number];
  color: string;
};

export const ISLAND_STATIC_PROPS: IslandTreeProp[] = [
  { kind: "tree", position: [-2.7, 0.08, -1.45], color: "#7ec46f" },
  { kind: "tree", position: [2.7, 0.08, -1.3], color: "#9ac96d" },
  { kind: "tree", position: [-2.45, 0.08, 1.45], color: "#f0a1aa" },
  { kind: "tree", position: [2.5, 0.08, 1.5], color: "#70b988" },
];

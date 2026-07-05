import { describe, expect, it } from "vitest";
import { ISLAND_STATIC_PROPS } from "./islandDecor";

describe("ISLAND_STATIC_PROPS", () => {
  it("keeps the default island free of static buildings and only places trees", () => {
    expect(ISLAND_STATIC_PROPS.length).toBeGreaterThan(0);
    expect(ISLAND_STATIC_PROPS.every((prop) => prop.kind === "tree")).toBe(true);
  });
});

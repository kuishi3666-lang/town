import { describe, expect, it, beforeEach } from "vitest";
import { seedState } from "../app/seedState";
import { clearAppState, loadAppState, saveAppState } from "./localPersistence";

describe("localPersistence", () => {
  beforeEach(() => {
    clearAppState();
  });

  it("returns null before state is saved", () => {
    expect(loadAppState()).toBeNull();
  });

  it("saves and loads app state", () => {
    saveAppState(seedState);
    expect(loadAppState()).toEqual(seedState);
  });
});

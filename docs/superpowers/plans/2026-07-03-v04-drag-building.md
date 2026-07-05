# V0.4 Drag Building Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add mouse dragging so users can place generated buildings directly in the 3D town.

**Architecture:** Keep city state authoritative in `cityEngine` and `appReducer`. `CityScene` handles pointer-to-ground projection and dispatches absolute building positions; `BuildingPrimitive` only exposes pointer events and visual selected/dragging feedback.

**Tech Stack:** React, TypeScript, React Three Fiber, Drei `OrbitControls`, Vitest, Playwright.

---

### Task 1: State Support For Absolute Placement

**Files:**
- Modify: `src/city/cityEngine.ts`
- Modify: `src/city/cityEngine.test.ts`
- Modify: `src/app/appTypes.ts`
- Modify: `src/app/appReducer.ts`
- Modify: `src/app/appReducer.test.ts`

- [x] Add failing tests for `setBuildingPosition`, including clamping to the island radius.
- [x] Add a reducer test for `building/set-position`.
- [x] Implement `setBuildingPosition(city, buildingId, position)`.
- [x] Add `building/set-position` to `AppAction` and reducer.
- [x] Run `npm test -- src/city/cityEngine.test.ts src/app/appReducer.test.ts`.

### Task 2: Scene Drag Interaction

**Files:**
- Modify: `src/scene/CityScene.tsx`
- Modify: `src/scene/BuildingPrimitive.tsx`
- Modify: `src/app/App.tsx`

- [x] Extend `CityScene` props with selected id, select callback, and set-position callback.
- [x] Add a drag controller inside the Canvas that projects pointer coordinates onto the ground plane.
- [x] Disable `OrbitControls` while dragging.
- [x] Pass pointer-down handlers into `BuildingPrimitive`.
- [x] Show selected/dragging rings and lift dragged buildings slightly.

### Task 3: Verification

**Files:**
- Existing tests and browser output.

- [x] Run `npm test -- --run`.
- [x] Run `npm run build`.
- [x] Run `npm run e2e`.
- [x] Use Playwright to create `output/town-pomodoro-v04-drag-building.png`.
- [x] Confirm dragging moves a building, keeps Chinese UI intact, and does not rotate the camera during drag.

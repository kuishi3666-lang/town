# V0.5 Placement Feel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make building placement feel more game-like with snap, cluster alignment, undo, selected-building information, and touch-friendly pointer behavior.

**Architecture:** Add deterministic placement helpers in `cityEngine`, persist a single undo entry in `AppState`, and keep scene interaction pointer-event based. UI controls stay in `App.tsx` and reuse the selected building state already introduced in V0.4.

**Tech Stack:** React, TypeScript, React Three Fiber, Drei, Vitest, Playwright.

---

### Task 1: Placement Helpers

**Files:**
- Modify: `src/city/cityEngine.ts`
- Modify: `src/city/cityEngine.test.ts`

- [x] Add failing tests for grid snapping.
- [x] Add failing tests for nearby cluster alignment.
- [x] Implement `snapBuildingPosition(city, buildingId, position)`.
- [x] Keep snapped positions inside the placement radius.
- [x] Run `npm test -- src/city/cityEngine.test.ts`.

### Task 2: Undo State

**Files:**
- Modify: `src/app/appTypes.ts`
- Modify: `src/app/seedState.ts`
- Modify: `src/storage/exportImport.ts`
- Modify: `src/app/appReducer.ts`
- Modify: `src/app/appReducer.test.ts`

- [x] Add failing reducer tests for committing snapped placement and undoing it.
- [x] Add a `lastPlacementUndo` field to app state.
- [x] Add `building/commit-placement` and `building/undo-placement` actions.
- [x] Normalize imported legacy state with `lastPlacementUndo: null`.
- [x] Run `npm test -- src/app/appReducer.test.ts`.

### Task 3: Scene And UI

**Files:**
- Modify: `src/scene/CityScene.tsx`
- Modify: `src/scene/BuildingPrimitive.tsx`
- Modify: `src/app/App.tsx`
- Modify: `src/styles/globals.css`

- [x] Commit snapped placement on pointer up or pointer cancel.
- [x] Preserve live dragging updates while dragging.
- [x] Add touch behavior with `touch-action: none` on the 3D scene.
- [x] Add undo button to the placement panel.
- [x] Add selected-building information panel in Chinese.

### Task 4: Verification

**Files:**
- Existing tests and output screenshots.

- [x] Run `npm test -- --run`.
- [x] Run `npm run build`.
- [x] Run `npm run e2e`.
- [x] Use Playwright to create `output/town-pomodoro-v05-placement-feel.png`.
- [x] Confirm snap, undo, selected info, and Chinese UI in browser.

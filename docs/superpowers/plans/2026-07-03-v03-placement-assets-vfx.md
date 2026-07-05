# V0.3 Placement Assets VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add user-controlled building placement, complete the six basic GLB reward models, and add lightweight spawn/upgrade feedback.

**Architecture:** Keep placement mutations in `appReducer`, reusable placement helpers in `cityEngine`, asset URL mapping in `buildingModelAssets`, and visual/audio feedback in scene/App components. Generated prototype assets stay script-driven so they can be regenerated consistently.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright, React Three Fiber, Drei, Three.js GLTFExporter.

---

### Task 1: Placement State And Reducer

**Files:**
- Modify: `src/app/appTypes.ts`
- Modify: `src/app/appReducer.ts`
- Modify: `src/city/cityEngine.ts`
- Test: `src/app/appReducer.test.ts`
- Test: `src/city/cityEngine.test.ts`

- [ ] Add actions for `building/select`, `building/move`, `building/rotate`, and `building/auto-place`.
- [ ] Add city helper functions for moving a building by delta, rotating it, and recomputing automatic placement.
- [ ] Write failing tests for moving, rotating, and auto-placing a building.
- [ ] Implement the reducer changes.

### Task 2: Placement UI

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/styles/globals.css`

- [ ] Add a compact “摆放建筑” panel.
- [ ] Let the user select an existing building.
- [ ] Add directional, rotate, and auto-placement controls.
- [ ] Keep all visible text Chinese.

### Task 3: V0.3 Generated Assets

**Files:**
- Modify: `scripts/generate-prototype-glb-models.mjs`
- Modify: `src/scene/buildingModelAssets.ts`
- Test: `src/scene/buildingModelAssets.test.ts`

- [ ] Extend the generator to write `workshop.glb`, `bookshop.glb`, `quiet_garden.glb`, and `color_house.glb`.
- [ ] Generate `building_pop.wav` and `upgrade.wav`.
- [ ] Map all six basic reward keys to GLB URLs.
- [ ] Run `npm run assets:models`.

### Task 4: Feedback

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/scene/BuildingPrimitive.tsx`

- [ ] Import and play `building_pop.wav` after a reward message.
- [ ] Import and play `upgrade.wav` after a settlement produces upgrades.
- [ ] Add stronger short visual feedback for recently upgraded buildings.

### Task 5: Verification

**Commands:**
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run e2e`
- [ ] Generate screenshots for placement and V0.3 assets.

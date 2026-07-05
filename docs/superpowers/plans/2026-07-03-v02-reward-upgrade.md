# V0.2 Reward Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a non-repeatable 3-to-1 settlement upgrade loop with structured Chinese feedback and lightweight 3D upgrade visuals.

**Architecture:** Keep reward placement in `cityEngine`, settlement upgrading in `dailySettlement`, and UI rendering in `App`. Same-day basic buildings cluster around the first building of that day; settlement consumes three matching basic buildings and replaces them with one upgraded building.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright, React Three Fiber, Drei.

---

### Task 1: Settlement Rules

**Files:**
- Modify: `src/city/cityTypes.ts`
- Modify: `src/city/dailySettlement.ts`
- Test: `src/city/dailySettlement.test.ts`

- [ ] Add `lastUpgradeBuildingIds: string[]` to `CityState` and initialize it in `EMPTY_CITY_STATE`.
- [ ] Replace `SettlementResult.summaryLines` with a structured report containing `summaryLines`, `upgradedBuildings`, `consumedBuildingIds`, and `categoryProgress`.
- [ ] Write failing tests for non-repeatable upgrade, multiple upgrades in one category, and progress output.
- [ ] Implement settlement so consumed level 1 buildings are removed from the city.
- [ ] Run `npm test -- src/city/dailySettlement.test.ts`.

### Task 2: App State Integration

**Files:**
- Modify: `src/app/appTypes.ts`
- Modify: `src/app/seedState.ts`
- Modify: `src/app/appReducer.ts`
- Modify: `src/storage/exportImport.ts`
- Test: `src/app/appReducer.test.ts`
- Test: `src/storage/exportImport.test.ts`

- [ ] Add `lastSettlementReport` to `AppState`.
- [ ] Keep `settlementSummaries` for compatibility, but derive it from the structured report.
- [ ] Write failing reducer test for storing structured report and avoiding repeated upgrades on repeated settlement.
- [ ] Add import migration defaults for older saved states missing new fields.
- [ ] Run `npm test -- src/app/appReducer.test.ts src/storage/exportImport.test.ts`.

### Task 3: Chinese UI Feedback

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/styles/globals.css`

- [ ] Replace the simple settlement output with a structured “成长结算” section.
- [ ] Add category progress chips for each category.
- [ ] Add a clear empty state when no upgrade is available.
- [ ] Keep all visible UI text Chinese.

### Task 4: 3D Visual Feedback

**Files:**
- Modify: `src/scene/BuildingPrimitive.tsx`
- Modify: `src/scene/CityScene.tsx`

- [ ] Keep same-day basic buildings visually clustered around the daily anchor.
- [ ] Make level 2 buildings larger and visually distinct in fallback geometry.
- [ ] Add stronger halo/sparkle for buildings in `city.lastUpgradeBuildingIds`.
- [ ] Keep existing GLB loading and spawn animation intact.

### Task 5: Verification

**Commands:**
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run e2e`
- [ ] Generate or refresh a screenshot with a settlement upgrade scenario.

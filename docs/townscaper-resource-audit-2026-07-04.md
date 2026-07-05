# Townscaper Resource Audit - 2026-07-04

## Audited Source

- `D:\betheone\ui\Townscaper`
- Target visual reference: pastel coastal stacked-town look with bright water, white foam, candy-colored walls, warm roofs, small windows, seawalls, and vertical tower stacking.

## Findings

The folder is not a normal reusable art pack. It contains:

- A Unity player build: `Townscaper.exe`, `Townscaper_Data`, `GameAssembly.dll`, Unity player DLLs.
- AssetRipper output: `recovered\AssetRipperExport`.
- A Unity project: `FocusTownStacker`.
- Imported recovered resources under `FocusTownStacker\Assets\_FocusTown\Imported\Townscaper`.

The recovered inventory includes scenes, prefabs, meshes, materials, textures, scripts, and audio. The useful-looking names include doors, windows, spires, splash meshes, water effects, plants, railing, props, and many audio clips.

## Licensing Boundary

Directly copying or shipping recovered Townscaper assets is not recommended unless there is explicit permission or a license that allows reuse. The local documents also describe these resources as recovered / AssetRipper output and frame them as reference material for clean-room rebuilding.

For this React/Three project, use these resources as visual and structural reference only. Rebuild original assets procedurally or create new GLB models with a similar art direction.

## Technical Compatibility

Current project:

- Runtime: Vite + React + React Three Fiber.
- Building models: `.glb` files in `src/assets/models`.
- Current model generator: `scripts/generate-prototype-glb-models.mjs`.
- Island and water: code geometry in `src/scene/CityScene.tsx`.

Townscaper folder:

- Most candidate objects are Unity `.prefab`, `.asset`, `.mat`, `.shader`, `.ogg`, `.png`.
- Unity `.prefab` / `.asset` files cannot be imported directly by React Three Fiber.
- Conversion to GLB would require Unity/Blender tooling and does not solve licensing.

## Clean-Room Visual Upgrade Route

Recommended next milestone: V0.6 Art Direction Rebuild.

1. Rebuild the generator with a Townscaper-like module kit:
   - beveled wall blocks
   - gable / hip roofs
   - small blue windows
   - cream trim
   - stone seawalls
   - balcony railings
   - tower spires
   - small decorative props

2. Replace the island:
   - current green cylinder island becomes a stone quay / seawall platform.
   - add stepped stone base and arch cutouts.
   - add shallow-water rim and foam rings.

3. Replace the water:
   - pastel cyan plane with transparent shallow/deep layers.
   - animated ripple rings near the island.
   - soft reflection-like under-shapes.

4. Replace six GLB buildings:
   - keep reward categories, but regenerate them as stacked coastal modules.
   - use warmer roofs, brighter walls, tiny windows, and more vertical variation.

5. Keep legal safety:
   - do not copy recovered meshes, prefabs, textures, audio, or shaders.
   - use independently generated geometry and materials.

## Decision

Do not directly use `Imported/Townscaper` or recovered AssetRipper assets in the current app.

Use the folder as reference and implement a clean-room Three.js/GLB art pass. The fastest safe path is to upgrade `scripts/generate-prototype-glb-models.mjs` and `src/scene/CityScene.tsx`, then verify screenshots against the provided reference image.

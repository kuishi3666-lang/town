# External GLB Assets - Kenney

This directory stores downloaded third-party GLB assets used or evaluated for the town Pomodoro scene.

## Policy

- Keep third-party assets isolated from project-generated models.
- Keep original `License.txt` files from each downloaded pack.
- Only wire assets into runtime when their license and source are recorded in code.
- Core task reward buildings remain clean-room generated models unless a later art pass intentionally replaces them.

## Downloaded Packs

| Pack | Source | License | Zip | Extracted files | GLB files | Runtime use |
| --- | --- | --- | --- | ---: | ---: | --- |
| Fantasy Town Kit 2.0 | https://kenney.nl/assets/fantasy-town-kit | CC0-1.0 | `raw-zips/fantasy-town-kit.zip` | 847 | 167 | Yes, selected decor |
| Modular Buildings | https://kenney.nl/assets/modular-buildings | CC0-1.0 | `raw-zips/modular-buildings.zip` | 554 | 108 | Candidate library |
| City Kit Suburban 2.0 | https://kenney.nl/assets/city-kit-suburban | CC0-1.0 | `raw-zips/city-kit-suburban.zip` | 216 | 40 | Candidate library |

## Runtime Assets

Runtime usage is declared in `src/scene/externalDecorAssets.ts`.

Current selected Fantasy Town Kit models:

- `lantern.glb`
- `fence-curved.glb`
- `stairs-stone.glb`
- `wall-arch.glb`
- `stall-green.glb`
- `tree-high-round.glb`

These are placed as non-core island decoration by `src/scene/ExternalDecor.tsx`.

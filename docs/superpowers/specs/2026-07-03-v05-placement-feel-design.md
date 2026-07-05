# V0.5 Placement Feel Design

## Goal

V0.5 upgrades building placement from free dragging to a more game-like interaction: buildings snap cleanly, cluster near each other, can be undone, and expose selected-building context in Chinese.

## Scope

- Dragging snaps to an invisible ground grid.
- Buildings dragged near another building align to a nearby cluster slot.
- Users can undo the previous manual placement.
- Selected buildings show a small information panel with category, level, source task count, and position.
- Pointer handling remains mouse-and-touch friendly through browser pointer events.

## Out Of Scope

- Hard collision physics.
- Multi-building selection.
- Rotating by dragging gestures.
- Full mobile layout redesign.

## Architecture

`cityEngine` remains the source of truth. It receives raw drag positions and returns snapped positions. `AppState` stores a single placement history entry for undo. `CityScene` keeps using pointer events so mouse, pen, and touch share one path. `App` renders the selected-building overlay and undo action in Chinese.

## Interaction Details

During drag, the building follows the pointer. On drag end, the app commits a snapped placement. The snap first rounds to an invisible grid, then checks nearby buildings. If another building is close, the dragged building aligns into a ring around that neighbor, creating a stronger settlement feel. The old position is stored as an undo entry before the snapped position is committed.

## Testing

Unit tests cover grid snap, cluster alignment, undo history, and reducer behavior. Browser verification checks that dragging still works, text stays Chinese, and the selected-building panel appears.

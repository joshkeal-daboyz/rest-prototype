ticket: 098b-lamp-loads
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section B of ticket 098: every lamp icon in play gets its load as a number beside it, and every scenery bulb gets its building's "1". Both are always shown (with or without a preview, and in the Relight), are never red, have no symbol kind, and are drawn by the existing `drawOverlayLabel` at the same gap as the fuse and feed numbers. Only `overlay.ts`, `cityview.ts` and `overlay.test.ts` may change.

## Does the branch do it?
- **B1, a lamp's number: met.** `overlayLabels` (`src/render3d/overlay.ts`) gains `loads: ReadonlyMap<string, number> = new Map()` as its last parameter. A new `o.type === "lamp"` branch pushes `{ text: String(load), x, y: o.y, red: false }` at the shared `x = o.x + o.size / 2 + OVERLAY_LABEL_GAP`, with no `kind`. It sits outside the preview and relighting guards, so it always shows. `cityview.ts` builds `loads` once per puzzle beside `ratings` (`n.load ?? 1` for every `lamp` node) and passes it in. The new case in `overlay.test.ts`, "every lamp reads its load, always and never red, and each scenery bulb its own 1 (098 B)", checks `"2"` and `"1"`, not red and with no kind, in three states: with a preview, with `null`, and with relighting. The breaker gets only its own `+3` preview delta. Hidden scenery lamps get no double number: `CityPuzzleConverted.hidden` ids have no `places` entry, so `overlayIcons` makes no icon for them.
- **B2, scenery bulbs: met.** The new `sceneryLabels(bulbs)` in `overlay.ts` returns `String(SCENERY_BUILDING_LOAD)` for each bulb, at `b.x + b.size / 2 + OVERLAY_LABEL_GAP, b.y`, with no kind. `cityview.ts` adds these labels to the frame's `labels` before `overlaySymbols` and `paintOverlay`. `paintOverlay` draws the scenery bulbs first and the labels later, so the numbers land on top of the bulbs. The same test case checks that the `mini()` fixture's three bulbs give `["1", "1", "1"]`.
- **B3, same style: met.** No new drawing code. The labels go through the existing `for (const l of labels) drawOverlayLabel(...)` loop in `paintOverlay`, and `glyphs.ts` is untouched.
- **B4, browser:** this is for Josh; I did not check it.
- **Tests already there:** `overlaySymbols` turns a label into an anchor only when it has both `l.kind` and `l.id`, so the new labels add no symbols, and the "reports each drawn symbol by kind" case is unchanged.
- **Run:** `npx vitest run --maxWorkers=2 src/render3d/overlay.test.ts` gave 26 passed. The only slow case (2.9 s) is the existing `loadCityView` one, not the new case.

## Rule conflicts and risks
- No change touches `src/grid/` or `src/night/`, adds a dependency, or changes a GDD Decided rule. The import of `SCENERY_BUILDING_LOAD` from `src/core/citycircuit.ts` into `src/render3d/` matches the ticket's Interfaces section and is allowed.
- The branch changes only the three files the ticket lists (plus the ticket file from the cut commit).
- Test count: 1 added, 0 rewritten. This is inside the ticket's "1 or 2" and well under 15. The test uses a fixture and builds no city.
- Risk, for Josh to see in the browser: on dense views like `s13-look-from-behind`, a lamp's number and a nearby goal marker or fuse label may overlap. This may occur, but I did not check it, since checking in the browser is criterion B4's job.

## Must fix
none

## Could improve
1. The criterion B1 test was meant to cover a lamp "with no `load`" reading "1". In the test, that lamp's entry is passed directly as `["l1", 1]`, so the `n.load ?? 1` default in `cityview.ts` is never tested. Moving the map's construction into a small helper in `overlay.ts` (for example `lampLoads(nodes)`) and calling it in the test would cover the default without adding a case.

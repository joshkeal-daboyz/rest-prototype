ticket: 090r-draw-on-change
assessment: partly
must-fix: 1

## What the ticket asked for, as I understood it
Ticket 090 section R, Fastest only. `cityview.ts`'s `draw()` builds a change key each frame from the camera, canvas size, `GridState` reference, whether the Relight is running, hover, highlight and focus, the load preview, the cue's ids, models or circuit stood, and the test switches. A changed key or a running Relight draws everything. Animations alone draw at 15 a second. Otherwise `drawLive`, `drawFx`, `gl.render` and the overlay are skipped. The decision is a pure `drawDue` with one test case. Josh's ruling of 29 Nov 2026 ("Keep it breathing (Recommended)") lets the 2D layer alone repaint at 15/s for the idle pulse, and reads "about 0 ms standing still" as the 3D city only.

## Does the branch do it?
Round 2. The head is 2f5eada plus a merge of main. Against `origin/main` the branch touches `src/render3d/cityview.ts`, `src/render3d/drawdue.ts`, `src/render3d/drawdue.test.ts` and this review. It adds 1 test case. `drawdue.test.ts` passed locally (1 test, 4 ms).

**Round 1's must-fix items.**
1. *Wire `drawDue` into `draw()` in Fastest only.* Done. `onDemand = quality.tier === "lowest"` (cityview.ts 1115) gates the whole block. Fast and High keep `drawScene = true` and draw every frame as before. The key is filled in place into `keyNow` and compared with `keyDrawn`, so nothing is allocated per frame. When the frame is not due, `draw` returns before `drawLive`, `drawFx`, `gl.render` and the overlay. `symbolList`, `icons`, `breaks` and `markers` keep the last drawn frame, so `hitTest`, `placeAt` and `goalArrowAt` stay true. When only the overlay is alive (`overlayAnim` without `sceneAnim` and no key change), `drawScene` is false: the city keeps its frame and only the 2D layer repaints. That is the split Josh approved.
2. *`sameDrawKey` compares `relighting`.* Done (drawdue.ts 55). The test gained the row "the frame after a Relight ends is due", which would fail if the comparison were dropped again.

Round 1's could-improve 1, comparing the cue's ids rather than their count, is also done: `k.cues` is a hash of the ids.

**Each acceptance criterion.**
- **AC1, when to draw (test).** Met by the single case in `drawdue.test.ts`. A moved camera, a new state reference and a running Relight are due at once. An animation alone is not due at 1/30 s and is due at 2/30 s. Nothing alive is never due, even at +100 s. The end of the Relight is due. Each row fails if its rule breaks.
- **AC2, the Relight is whole.** Met in code. `k.relighting` makes every Relight frame due, `plan_ !== null` makes it a scene frame, and the first frame after it is due through the key.
- **AC3, seen.** This is for Josh in a browser. The code can deliver it, with one gap in the overlay's animations (Must fix 1).
- **AC4, the Surface.** For Josh, after merge.

**Every redraw trigger round 1 listed.**
- Reach and fog moving with the camera: covered. `updateReach(false)` and `standCircuit()` run before the key is built, and the camera's position, quaternion, zoom, fov and projection scales are in the key.
- `setRenderTest`: covered, it bumps `drawRev`.
- `standCircuit()` and model loads, with the lighting re-apply: covered. Both bump `drawRev`. The model-load bump sits in the same block as the re-apply.
- Window glow and dim at the Relight and in a brownout: covered. `plan_ !== null` and `state.brownout` are in `sceneAnim`. A lit lamp implies `state.powered.size > 0`, which is also in `sceneAnim`.
- The x-ray layers: covered through hover and the cue hash.
- The fuse bolt, the brownout arcs and the bursts: covered. `notify` bumps `drawRev`, and `blows.length` and `fx.alive()` are in `sceneAnim`. A repair's burst is spawned on the frame the state reference changes, and `fx.alive()` then carries it.
- `setInsets`: covered, it bumps `drawRev`. `resize` bumps it too.
- The overlay's own clock (`iconCtx.time`): **partly covered**. `overlayAnim` counts timer rings and flip pulses (`state.timers.size > 0`) and the icons' idle ring (`icons[i].idle`). It does not count the goal markers. In `goalMarkers` (overlay.ts 480), a dark goal's star, name pill and edge arrow breathe with `breath(ctx.time, GOAL_PULSE_S)`. They are drawn through `drawGoalMarker` and `drawGoalArrow` (cityview.ts 689-730). Suppose no throwable breaker or switch icon is inside the canvas: icons are only built for nodes on screen (overlay.ts 191), so panning away from the controls does it. With no timer, nothing powered, sparking or hovered, and a dark goal, no frame is due. The marker then freezes mid-breath. This may occur, not checked on a city: it needs the camera off every control. See Must fix 1.

## Rule conflicts and risks
- No hard-rule break. Every change is in `src/render3d/`, which the ticket lists. `drawdue.ts` is pure: no DOM, no timers, no imports. Nothing touches `src/grid/` or `src/night/`, adds a dependency, or changes a GDD rule. `main.ts` is untouched, as the ticket asks.
- The module is named `drawdue.ts`, not the ticket's `ondemand.ts`. This is harmless, and the "must not" lists of P and G1b don't name either.
- Any later redraw input, such as a new setter or an async texture, must bump `drawRev`. Otherwise it shows only at the next change in Fastest. That is inherent to the design; the comment at line 1114 says so.

## Must fix
1. **`src/render3d/cityview.ts`: count a dark goal marker's breathing as an overlay animation.** Next to the `icons[i].idle` loop in `draw()`, also set `overlayAnim` when any entry of the last drawn `markers` has `pulse < 1`. Lit goals and goals during the Relight are fixed at exactly 1, so they don't count. Expected effect: in Fastest, a dark goal's star or edge arrow keeps breathing at 15/s even when no breaker or switch icon is on screen, and the city still is not redrawn.

## Could improve
1. Note `drawdue.ts` in the ticket's Files line in place of `ondemand.ts`, so the ticket matches the code.
2. Add a one-line comment by `overlayAnim` listing the overlay's time-driven pieces (idle ring, timer and flip rings, goal markers), so the next overlay animation gets added there too.

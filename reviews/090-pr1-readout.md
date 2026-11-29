ticket: 090-pr1-readout
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
PR 1 of ticket 090 (sections D1 and D2): the city play view keeps 60-frame medians of its own draw, `gl.render`, the overlay and (where offered) the GPU, and takes live City (All / Puzzle only / Off) and Overlay (On / Off) switches. The sound popover gets a "Show details" box and the two test rows, and the readout shows two short lines that Josh can read off a photo on the Chromebook (M1).

## Does the branch do it?
Diffed against `origin/main` (local `main` is behind it; the 087 files in `main...HEAD` are already on `origin/main`). The core types (`RenderTest`, `RenderStats`, `FrameDetails`, `RENDER_TEST_OFF`) come from the architect's cut commit 055bd30, as the ticket's Interfaces section says. D1's commit touches only `src/render3d/`; D2's commit touches only `src/ui/` and `src/main.ts`. Both are inside their sections' file lists.

**D1.1, "puzzle" draws only the frame (no test).** `updateReach` in `src/render3d/cityview.ts` runs `reachVisible(reachChunks, reachAt, 0, reachKeep)` while `test.city === "puzzle"`, in every tier: the early return now lets it through when `reaching` is false. The fog is moved only when `reaching` is true. Going back to "all" works because `setRenderTest` sets `reachDirty`. In a tier with no reach, `reachW` is `Infinity`, so every chunk comes back on. The reach case in `quality.test.ts` covers the helper, as the ticket says. Met as written.

**D1.2, the medians (1 case).** `createTimingRing`, `pushTiming` and `medianOf` in `src/render3d/quality.ts` use a `Float64Array(60)` and push without allocating. `medianOf` copies and sorts, so it allocates, and it runs only from `renderStats()`. The test "timing ring (090 D1): is null before 60 timings, then the median of the last 60, wrapping" checks 59 values give null, 1..60 gives 31, and 60 more pushes give 5 after the ring wraps. It is a real rule test and would fail on an off-by-one in the count or the wrap. `renderStats()` returns null until `drawRing` holds 60 values. The GPU figure has its own threshold of 10 (`medianOf(gpuRing, 10)`), which suits a query that returns results only every few frames. Met.

The GPU timer follows the ticket. `pollGpu` checks `QUERY_RESULT_AVAILABLE` and never waits. Only one query is in flight at a time. A disjoint result empties the ring (`count = 0`). `gpuMs` is null when the extension is missing.

`"none"` skips `gl.render` and sets calls and triangles to 0, as `RenderStats`' doc says. `overlay: false` clears the overlay canvas once (`overlayBlank`) and skips building and painting it. `icons`, `breaks`, `markers` and `symbolList` keep the last painted frame, so clicks still pick. No switch compiles a program: only `visible` and the `gl.render` call change.

**D1.3, seen (browser).** Josh's to check, not mine. Nothing in the code works against it.

**D2.1, the text (1 case).** `frameDetailsText` in `src/ui/quality.ts`. The test "the detailed readout's text (090 D2)" checks the ticket's two example lines exactly. It also checks that `gpuMs` null gives `· gpu - ·`, that `scriptMs` 200 gives `wait 0 ms`, and that `render` null gives the first line plus the tier word. Every part of the criterion is asserted. Met.

**D2.2, the switches reach the view live and reset on reload (no test).** In `main.ts`, `onRenderTest` stores the test and calls `renderTestOf(renderer)?.setRenderTest(next)`. A new stage's view gets the current `renderTest` right after it is made. `renderTest` is a module `let` that starts at `RENDER_TEST_OFF` and is never stored, so a reload resets it. "Show details" is stored under its own key `rest-circuits.frame-details.v1` and is off by default. Met as a pass-through.

**D2.3, seen in the itch build (browser).** Josh's to check. The script ring times the frame callback from its top to just before `requestAnimationFrame`, which covers the view's draw and `ui.update`, as asked. `frameMs` and `scriptMs` both use the new `medianMs`. `frameRate`'s refactor onto `medianMs` gives the same results, and the existing 084 F3 case still covers it.

**Count.** 2 cases added, 0 rewritten (the cap is 3). Both run on fixtures, with no city. The two changed files pass locally: 8 tests, 720 ms.

**The builder's calls beyond the ticket's wording:**
- *`UIDeps.renderTest` (the starting value).* This is needed. The UI is mounted again for each stage, so without the field the rows would show All/On while the view still held the player's earlier switch. The ticket requires the switches to carry over to a new stage, so the UI has to be told the current state. It is optional and additive. Fine.
- *Unticking "Show frame rate" or "Show details" resets the test to All/On.* This is not in the ticket, but it doesn't conflict with any criterion, and it stops a switch staying on where it can't be seen. Josh could otherwise be left with an empty city and no rows to fix it. Fine. Worth one line when it is shown to Josh.
- *Render stats polled only while details are shown.* The ticket asks for exactly this ("Twice a second, while details are shown"). `setFrameDetails(null)` is sent when details are off, and that is cheap.
- *Canvas size in device pixels.* `RenderStats`' doc in core says "The view's canvas in device pixels", so this is the interface's own choice, and it is the figure that matters for a per-pixel cost. `pixelRatio` is carried but not shown, which matches the ticket's line format.
- *"Puzzle only" may wrap in the 200 px popover.* Cosmetic, for Josh to judge by eye. Under Could improve.

## Rule conflicts and risks
- `src/grid/` and `src/night/` are untouched. No new dependency. No GDD rule touched. `src/ui/` imports only from `src/core/` (`RENDER_TEST_OFF`, a value, the way `isQualityTier` already is). `main.ts` reaches the view through a narrow duck-typed `renderTestOf`, the same pattern as `symbolsOf`.
- **Readings could mix states during M1 (risk to the purpose, not to a criterion).** The rings are not cleared when a switch changes. All the medians are over the last 60 frames: draw, render, overlay, GPU, and main.ts's frame and script times. At 5 fps that is 12 s. M1 says "After 5 seconds in each state, photograph", which is about 25 frames at 5 fps. So each photo after a switch would show a median still mostly made of the previous state, which could hide what the readings are meant to show. This is the ticket's design as written (60 frames, 5 s), so it is not a must-fix on the builder. The main session should settle it before M1 (Could improve 1).
- The branch is `ticket/090-mali-tier`, not the `ticket/090d-device-test` the ticket names. Cosmetic.
- "puzzle" with reach 0 also keeps any chunk whose bounding sphere contains the camera's ground aim point, not only the frame's chunks. That is what the architect's "reach 0" specifies, and with the camera still on s06 the aim point is inside the frame anyway.

## Must fix
none

## Could improve
1. Make an M1 photo show only the state it is taken in. Either clear the view's four rings in `setRenderTest` (`src/render3d/cityview.ts`; `renderStats()` then returns null, and line two shows only the tier until 60 new frames are drawn) and clear `scriptTimes` and `frameIntervals` in `onRenderTest` (`src/main.ts`), or have the architect change M1 to "wait until the readout has settled, about 15 s at 5 fps". The main session should pick one before Josh takes the Chromebook photos.
2. `src/ui/index.ts` `.perf-row`: if "Puzzle only" wraps in the 200 px popover, put `white-space: nowrap` on the buttons or let the City row's three buttons wrap as a group. Cosmetic; leave it unless Josh notices.
3. `src/render3d/cityview.ts` `draw()`: `t0 = performance.now()` is now always taken, and `perf=1`'s `perfMs` still measures to after `gl.render`. That is fine, but the comment on `perfMs` ("draw call to render end") is the only thing that tells the two figures apart. A word on how `drawMs` (which includes the overlay) differs from perf=1's figure would help when the M1 rows are put beside the 081-F perf rows.

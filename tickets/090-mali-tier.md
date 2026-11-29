# 090 · A Fastest tier for the Chromebook

owner: renderer (D1, L1b, R, G1a, G1b, P), ui (D2, L1c, J), lead-architect (L1a)
status: open (approved: G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)")
branch: ticket/090-mali-tier (the cut); one branch per PR below

## Josh's answers (29 Nov 2026, on a card, relayed by the main session)

- **G1:** "Approve (Recommended)". PR 1, the readout, is built first; Josh reads it on the Chromebook before the tier is built.
- **Q1, the tier's name:** "Fastest (Recommended)".
- **Q2, the bar:** "30 fps standing still (Recommended)".
- **Q3, the animation rate in Fastest:** "15 a second (Recommended)".

## Why

Josh, 29 Nov 2026: **"Fast mode did not help the chrome book. It's running at 5 FPS."** It is 5 fps all the time, on every stage, with the camera still or moving. Auto picks Fast there, because `LOW_GPU` in `src/render3d/quality.ts` matches "Mali".

**The device (from its `chrome://gpu`).** ARM Mali-G52 (MediaTek, ChromeOS "corsola"). WebGL is hardware accelerated through ANGLE on OpenGL ES 3.2, not SwiftShader, with the passthrough command decoder and the driver workaround `msaa_is_slow`. The screen is 1536 x 864 CSS px at device pixel ratio 1.25 (a 1920 x 1080 panel) at 60 Hz. The CPU is a low-end ARM (Cortex-A55/A76 class). Nobody can profile it from here. Josh can read the in-game readout (sound menu, "Show frame rate") and press buttons.

**It is not the pixels.** Josh shrank the Chrome window to about a quarter of the screen with the readout on. His answer on a card: **"Little change"** (still about 5 to 8 fps). A quarter of the pixels gave almost nothing back, so the cost is paid per frame, whatever the window's size. Likely costs, the architect's reading:
- **Draw calls.** About 1,100 a frame on s06 in Fast (084 F2b's reach), each through ANGLE's translation on a weak CPU. Building pieces are most of them. 081 F's default run had building pieces at 3,987 of about 4,100 calls, because they are instanced per (key, colourway, sub-mesh, 60 m chunk).
- **Script.** Every frame does the same work, changed or not:
  - the overlay canvas is cleared and repainted, with icons, labels and markers rebuilt (`cityview.ts` `draw`);
  - the live layer and the effects are written;
  - `measureBlockers` reads the HUD's rects right after `ui.update()` writes it, which can force a layout each frame (`main.ts`);
  - a flickering building re-uploads its whole `windowLevel` buffer (`setBuildingGlow`).
- **Vertices.** About 1.5 M triangles in view. A tiling GPU like the Mali bins every one of them before shading.

So this ticket goes after **fewer calls, less script per frame, and no frame drawn when nothing changed**. Pixels (render scale, cheaper materials) come last and only if the readings point there. 084 F's levers that were per pixel (ratio 1, no antialias) are kept, and they cost nothing.

**What the look must keep.** No Decided rule in the brief's "Rules carried over" is about drawing, and none changes here. "The Relight can't be interrupted" binds the frame cap and on-demand drawing below: the Relight's clock runs on play's `dt` and is never paused, skipped or cut short, and every frame during it is drawn. Josh's own 081 calls also hold in every tier, because they are the game's look, not a tier's:
- the city is at night (085: a production build is always night);
- a building's windows light when current reaches it (081 L1), in the lamps' Relight order with the flare and the brownout dip;
- a target building burns gold (081 W3);
- live drops glow and pulses move away from the feed;
- the overlay's icons and labels stay sharp and readable.

A section that would break one of these stops and reports.

## Goal

On Josh's Chromebook (Mali-G52), the game picks a new lowest tier, **Fastest**, by itself. In it s06 plays at the bar, **30 fps standing still** (Q2, answered) with the night city, its lit windows, the gold targets and the Relight intact. Before that, Josh can tell from the menu alone where the frame's time goes: script, the city's draw, or waiting on the GPU. Fast and Sharp are unchanged on Alice's Surface and on Josh's PC.

## Sections and PRs, in order

| PR | Sections | Owner | After | Cases |
| --- | --- | --- | --- | --- |
| 1 | **D1** the view measures itself and obeys the test switches; **D2** the test rows and the detailed readout | renderer, then ui, on one branch `ticket/090d-device-test` | G1 | at most 3 added |
| — | **M1**: Josh reads the readout on the Chromebook (protocol below) | Josh, relayed by the main session | PR 1 merged, in an itch build | |
| 2 | **L1a** the tier in core; **L1b** Fastest chosen and set; **L1c** the Graphics row and the frame cap | lead-architect, renderer, ui, on one branch `ticket/090l1-fastest` | M1 read (Q1 answered: Fastest) | 2 rewritten, at most 2 added |
| — | **M2**: M1's protocol again, in Fastest | Josh | PR 2 merged | |
| 3 | **R** in Fastest the frame is drawn only when something changed | renderer, `ticket/090r-on-demand` | PR 2 (Q3 answered: 15 a second) | at most 2 added |
| 4 | **G1a** building pieces merged per chunk and material, in Fastest | renderer, `ticket/090g1a-merge-buildings` | PR 2 | at most 2 added |
| 5 | **G1b** street tiles, dressing and furniture merged per chunk and material, in Fastest | renderer, `ticket/090g1b-merge-dressing` | PR 4 | at most 1 added |
| 6 | **P** small props dropped in Fastest | renderer, `ticket/090p-props` | PR 2 | 1 added |
| 7 | **J** the HUD's rects measured only when they can have moved | ui, `ticket/090j-blockers` | PR 2 | 1 added |

**The stop at the bar.** After each PR from 3 on merges, Josh reads M1's protocol again on the Chromebook. When s06 holds the bar (30 fps standing still, Q2), the PRs not yet started are not started. The main session asks Josh on a card whether to stop or go on. **M1's readings set the order of PRs 3 to 7, not whether they exist.** The main session puts that order to Josh on a card after M1 (the rule for reading it is under M1). The order in the table is the recommendation if the readings point nowhere clearly.

**Not cut, held for the readings (the pixel levers).** Cheaper materials in Fastest (`MeshLambertMaterial` clones carrying the window shader's patch) and fewer street lights (0, with ground glow pools on the street faces in their place) are per pixel. The quarter-window answer says they are not the cost. If M2 or a later reading still shows a large wait after R and G1, the architect cuts them as their own sections and asks Josh about the street lights then, since the spill on the street is his 081 W2 look.

No GDD rule, grid rule or city-grammar rule changes, so there is no `pipeline-designer` pre-check and no `tickets/rules-coverage.md` row moves. No stage, city number or puzzle file changes. **No new dependency** (`BufferGeometryUtils.mergeGeometries` is already imported from three's examples in `windows.ts`).

---

### D1 · The view measures itself and obeys the test switches (renderer). PR 1, branch `ticket/090d-device-test`, first

**Goal.** The play view keeps medians of what its frame costs, hands them to main.ts on request, and can be told to draw only the puzzle's chunks, no city at all, or no overlay, live, so Josh can see which part of the frame the 5 fps lives in.

**How (the architect's choice).** Against `RenderTest` and `RenderStats` in `src/core/quality.ts` (written):
- A new optional interface in `maprender.ts`, kept apart from `MapRenderer` as the others are, so existing fakes still compile:
  ```ts
  export interface MapRenderTest {
    /** Medians over the last 60 drawn frames and the last frame's counts; null before 60 frames. */
    renderStats(): RenderStats | null;
    /** Live; the view keeps a copy. */
    setRenderTest(test: RenderTest): void;
  }
  ```
  The play view (`createCityPlayRenderer3d`) implements it.
- The view keeps three rings of 60 timings, allocation-free (`Float64Array`s, as `perf=1` does): its whole `draw()`, `gl.render` alone, and the overlay's build and paint alone. Medians are taken only when `renderStats()` is called (main.ts calls it twice a second while the details are shown), never every frame.
- `gpuMs`: where `EXT_disjoint_timer_query_webgl2` is offered, one query around `gl.render` at a time, read when its result is available (a query in flight is never waited on), and the median of the last results. Where it is not offered, or `GPU_DISJOINT_EXT` reports a disjoint, the value is null.
- The city switch:
  - `"puzzle"` runs `reachVisible` with reach 0 and the job frame as `keep`, in every tier, whatever the camera does, so only the chunks that meet the puzzle's frame draw. The city-wide parts F2b left unchunked still draw.
  - `"none"` skips `gl.render` (the overlay still paints over a canvas left as it was).
  - Back to `"all"`, the tier's reach applies again, at once.
- `overlay: false` clears the overlay canvas once and skips building and painting it. Picking keeps the icon and break lists of the last frame painted.
- No program compiles because of a switch: only `visible`, and whether `gl.render` is called, change.

**Acceptance criteria.**
1. [ ] **`"puzzle"` draws only the frame.** **no test**: `reachVisible` with reach 0 and a `keep` box is covered by `quality.test.ts`'s reach case. Seen in criterion 3.
2. [ ] **The medians.** `renderStats()` returns null before 60 drawn frames, then the medians and the last frame's counts. **test**: 1 case, on the pure ring helper the builder writes for the three timings (for example `pushTiming(ring, ms)` and `medianOf(ring)`): fewer than 60 is null, 60 known values give their median, and the ring wraps.
3. [ ] **Seen.** On Josh's PC, s06, `quality=low`:
   - `"puzzle"` leaves the district and its four streets with the rest of the city gone, and `perf=1`'s calls fall;
   - `"none"` leaves the last frame still on the canvas with the overlay live over it;
   - `overlay: false` leaves the city drawn and the icons gone, and a click on a breaker still throws it;
   - each one back to its default restores the view at once, with no program compiled (`gl.info.programs` unchanged).

   The builder reports `renderStats()` for the default and the three switches. **browser**.

**Files.** `src/render3d/cityview.ts` (the rings, the switches, `renderStats`, the timer query), `src/render3d/maprender.ts` (the interface), `src/render3d/quality.ts` (the ring helper, if it lives there) and `quality.test.ts`, `src/render3d/index.ts` (exports). **Must not:** `src/core/`, `src/ui/`, `src/main.ts`, `windows.ts`, `plan3d.ts`.

### D2 · The test rows and the detailed readout (ui). PR 1, after D1 on the same branch

**Goal.** In the sound menu, under "Show frame rate", Josh can turn on "Show details". The readout then gives the frame's split. Two rows, City (All / Puzzle only / Off) and Overlay (On / Off), switch the test live, with no reload. Everything goes back to normal on a reload.

**How (the architect's choice).**
- In the popover, under "Show frame rate": a "Show details" checkbox, shown only while "Show frame rate" is on and stored under its own key (off by default). Below it, a "Performance test" group: **City** (All, Puzzle only, Off) and **Overlay** (On, Off), and the note "Resets when the page reloads."
- `main.ts` times its whole frame callback (from the top of `frame` to after the view's draw and `ui.update`) into a 60-entry ring. Twice a second, while details are shown, it hands the ui a `FrameDetails`:
  - `fps` and `frameMs` from the existing intervals;
  - `scriptMs` from that ring;
  - `tier` from `pageQuality()`;
  - `render` from the view's `renderStats()` when the renderer has it.
- The ui calls a new dependency, `onRenderTest(test: RenderTest)`; `main.ts` passes it to the view's `setRenderTest`. Opening a new stage passes the current test to the new view.
- `frameDetailsText(d: FrameDetails): string`, pure, gives two short lines, so Josh can read them off a photo:
  - `6 fps · frame 170 ms · script 41 ms · wait 129 ms`
  - `draw 35 (render 22, overlay 9) · gpu 30 ms · 1,104 calls · 1.52 M tris · 1536 x 864 · Fast`

  `wait` is `frameMs - scriptMs`, never below 0. `gpu` reads `gpu -` when null, and `render` null leaves the second line as only the tier. The readout's box grows to two lines and still covers neither the HUD, the goal list nor a marker (084 F3's place).

**Acceptance criteria.**
1. [ ] **The text.** **test**: 1 case: a full `FrameDetails` gives both lines as above, with wait at least 0, and `gpuMs` null gives `gpu -`. `render` null gives the first line and the tier only.
2. [ ] **The switches reach the view, live, and reset on reload.** **no test**: a pass-through; seen in 3.
3. [ ] **Seen, in the itch build** (`npx vite preview`, 083 A's route), on Josh's PC:
   - "Show details" shows both lines, and they change twice a second;
   - City "Puzzle only" and "Off", and Overlay "Off", do what D1 criterion 3 says;
   - a reload puts the rows back to All and On, with "Show details" still on.

   **browser**.

**Count (PR 1).** At most 3 added: D1's 1, D2's 1, and at most 1 more if the builder needs one for the timing ring in main.ts (it lives in `src/ui/` as a pure helper if so).

**Files.** `src/ui/` (the rows, the checkbox, `frameDetailsText`, its test), `src/main.ts` (the script ring, `FrameDetails`, `onRenderTest`). **Must not:** `src/render3d/`, `src/core/`. `src/ui/` imports types from `src/core/` only.

### M1 · Josh reads the Chromebook (protocol)

On the Chromebook, in the itch build with PR 1 in it, the browser maximised, `s06-behind-the-fuse` before power, the camera still, "Show details" on. After 5 seconds in each state, photograph the readout:
1. as it opens (City All, Overlay On);
2. City Puzzle only;
3. City Off;
4. City All, Overlay Off.

Then 5 while panning, City All. The main session writes the five rows into `docs/design/081-F-measurements.md` under a "090 M1" heading.

**How the main session reads them (for the order card after M1).**
- **Script large** (say over 25 ms) even with City Off: the frame's JavaScript is the cost. R (no frame when nothing changed) and J go first.
- **City Off gives most of the frame back, and Puzzle only gives back a lot:** it is the scene's calls and vertices. G1a, G1b and P go first.
- **Overlay Off gives back a lot:** R goes first (its overlay part).
- **Wait large and `render` small, with City Off giving it back:** the calls are paid in the GPU process (ANGLE) or on the GPU. G1a and G1b go first.

  Only if Puzzle only gives little back while City Off gives all of it does the architect cut the held pixel levers.

### L1a · The Fastest tier in core (lead-architect). PR 2, branch `ticket/090l1-fastest`, committed at the branch's start

Written when the branch is made, not on the cut branch: widening the tier type breaks the `Record<QualityTier, ...>` tables in `src/render3d/quality.ts` and `src/ui/quality.ts`, so it lands in the same PR as L1b and L1c that fill them. The exact change to `src/core/quality.ts`:
- `export type QualityTier = "lowest" | "low" | "high";` (`lowest` is Fastest);
- `QUALITY_TIERS = ["lowest", "low", "high"]`;
- `isQualityTier` accepts `"lowest"`;
- `QUALITY_STORAGE_KEY` and `QUALITY_PARAM` stay. A build before this one reads a stored `"lowest"` as Auto.

The id is `lowest`; the player word is "Fastest" (Q1).

### L1b · Fastest chosen and set (renderer). PR 2, after L1a

**Goal.** A Mali, Adreno or PowerVR GPU, or a software renderer, gets Fastest on Auto. `quality=lowest` forces it. Fastest has Fast's per-pixel savings and a shorter reach, and is capped at 30 frames a second. Intel UHD and HD Graphics stay Fast, and everything else stays Sharp.

**How (the architect's choice).**
- `LOW_GPU` loses the mobile and software names. A new `LOWEST_GPU = /\bMali\b|\bAdreno\b|PowerVR|SwiftShader|llvmpipe|Microsoft Basic Render/i` is tested first, with reason `gpu`.
- Memory at most 4 GB stays `low`. A Chromebook's `deviceMemory` is not a reliable mark of its GPU, and the GPU string is read first anyway.
- `QUALITY_SETTINGS` gains `lowest` and two fields on every tier:
  - `maxFps`: `Infinity` for high and low, 30 for lowest;
  - `overlayMaxRatio`: 2 for high and low (today's), 1 for lowest.
- Lowest's values: `maxPixelRatio` 1, `antialias` false and `streetLightsMax` 8, as Fast; `reachM` **60**, with F2b's fog from 0.6 x reach. The furthest zoom-out still meets F2b's rule that the puzzle's frame is always kept.
- The pixel ratio stays at 1, not below. The quarter-window answer says pixels are not the cost, and the overlay's sharpness is worth more.
- The overlay canvas's ratio is `min(dpr, 2, overlayMaxRatio)`.
- `maxFps` is read by main.ts (L1c). The view does not cap itself.
- `perf=1`'s first line names `lowest` as it names the others.

**Acceptance criteria.**
1. [ ] **The choice.** **test**: rewrite `quality.test.ts`'s first case (1 rewritten):
   - the Chromebook's string `ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)` is `lowest/gpu`, and so are an Adreno, a PowerVR and a SwiftShader string;
   - UHD 615 and the Laptop Go stay `low/gpu`, and Iris and RTX stay `high/default`;
   - memory 4 stays `low/memory`, and an address `lowest` beats a saved `high`.
2. [ ] **The address.** **test**: rewrite the address case (1 rewritten): `?quality=lowest` is lowest, and the old values still read as before.
3. [ ] **Seen.** On Josh's PC, s06, `quality=lowest`:
   - the city ends in fog about a block past the district;
   - the puzzle's whole frame is drawn at the furthest zoom-out;
   - `perf=1` names `quality=lowest`;
   - no program compiles after the first frame;
   - Fast and Sharp look as on `main`.

   **browser**.

**Files.** `src/render3d/quality.ts`, `quality.test.ts`, `cityview.ts` (the overlay's ratio only) and `title3d.ts` (only if the new fields need it). **Must not:** `windows.ts`, `lightrig.ts`, `plan3d.ts`, `src/ui/`, `src/main.ts`.

### L1c · The Graphics row names Fastest, and the frame cap (ui). PR 2, after L1b

**Goal.** The Graphics row reads Auto (Fastest), Fastest, Fast and Sharp. In Fastest the frame loop draws at most 30 times a second, so the Chromebook is not asked for 60 frames it cannot make, and heats less.

**How (the architect's choice).**
- `TIER_WORD.lowest` is `"Fastest"` (Q1). `graphicsOptions` lists Auto, then lowest, low and high. `readQuality` accepts `"lowest"` through `isQualityTier`, unchanged.
- `frameDue(now, lastDrawn, maxFps): boolean`, pure: true when `maxFps` is Infinity, or when `now - lastDrawn >= 1000 / maxFps - 2` (2 ms of slack, so a 60 Hz screen draws every second vsync and does not drift to 20 fps).
- `main.ts`'s `frame` returns early, after requesting the next frame, when it is not due. The skipped frame does nothing: no tick, no draw, no ui update.
- `dt` on the drawn frame is `now - last drawn`, still clamped to 0.1 s as today, so play, the clock and the Relight keep real time. The Relight is never skipped or cut short (Decided: it can't be interrupted).
- The fps readout counts drawn frames.

**Acceptance criteria.**
1. [ ] **Fastest's word.** **test**: rewrite `src/ui/quality.test.ts`'s first case (1 rewritten): `"lowest"` reads back as lowest, and `graphicsOptions("lowest")` is `Auto (Fastest), Fastest, Fast, Sharp`.
2. [ ] **The cap.** **test**: 1 added: at 30 fps, a frame 31.3 ms after the last drawn is due, 16.7 ms after is not, and with Infinity every frame is due.
3. [ ] **Seen, in the itch build.** On Josh's PC with Fastest chosen, the readout holds at about 30. A Relight on s01 runs its whole course and the win splash comes when it did. **browser**.

**Count (PR 2).** 3 rewritten, 1 added.

**Files.** `src/ui/quality.ts`, its test, `src/ui/index.ts` (only if the row's layout needs it), `src/main.ts` (the cap). **Must not:** `src/render3d/`, `src/core/`.

### M2 · M1's protocol again, in Fastest

As M1, with Auto showing "Auto (Fastest)". The rows go under "090 M2". If s06 holds the bar, the main session asks Josh on a card whether to stop.

### R · In Fastest the frame is drawn only when something changed (renderer). PR 3, branch `ticket/090r-on-demand`

**Goal.** In Fastest, when nothing on screen has changed, the city is not drawn again and the overlay is not repainted. While only animations run (pulses, the idle pulse, sparks, flicker, the cue), they are drawn at **15 a second** (Q3), not at 30. Every frame of the Relight is drawn at the full 30. Fast and Sharp draw every frame as today.

**How (the architect's choice).**
- In `draw()`, the view builds a change key from what it already has. It does not allocate; it compares numbers and references:
  - the camera's position and quaternion, and the canvas size;
  - the `GridState` reference, `overlay.relightT !== undefined`, `hover`, `highlight` and `focus`;
  - the load preview's reference, and the cue's ids;
  - whether models or the circuit were (re)stood this frame;
  - the test switches.
- Then:
  - **The key changed, or the Relight runs:** draw everything, as today.
  - **Only an animation is alive** (a live pulse, sparks or a blow with particles alive, a flickering building, an idle pulse, the cue's motion): draw everything, at most at 15 a second (Q3).
  - **Otherwise:** skip `drawLive`, `drawFx`, `gl.render` and the overlay's build and paint. The canvas keeps the last frame (`preserveDrawingBuffer` is not needed: a WebGL canvas is not cleared when it is not drawn to).
- `symbols()`, `hitTest` and `placeAt` keep the last frame's lists, which are still true, because nothing moved.
- Whether a pulse is alive comes from the live layer's own state, not a new rule: a powered line with pulses is an animation.
- R applies in Fastest only. Fast and Sharp still draw every frame, so Alice's machine and Josh's PC are unchanged.

**Acceptance criteria.**
1. [ ] **When to draw.** **test**: 1 case, on a pure `drawDue(prev, next, nowS, lastDrawnS, rateHz)` (or the builder's name):
   - a changed camera, a changed state reference, or a Relight running is due at once;
   - an animation alone is due only after 1 / rate;
   - nothing changed and nothing alive is never due.
2. [ ] **The Relight is whole.** **no test** beyond 1's Relight row. Seen in 3.
3. [ ] **Seen.** On Josh's PC, s06, `quality=lowest`, with D2's details on:
   - standing still before power, `draw` falls to about 0 ms and calls to 0 between redraws;
   - a pan, a hover, a throw and a repair each show at once;
   - pulses move smoothly enough to read their direction, at 15 a second;
   - the Relight ignites in order with the flare, and its win splash comes when it did;
   - the callouts and the guide's ring still sit on their symbols.

   **browser**.

**Count.** At most 2 added (the builder may split criterion 1's table in two).

**Files.** `src/render3d/cityview.ts` and a pure helper with its test (in `quality.ts` or a new `src/render3d/ondemand.ts`). **Must not:** `src/main.ts` (it keeps calling `draw` every frame, and the view decides), `src/ui/`, `src/core/`, `windows.ts`, `fx.ts` (read whether particles are alive through its existing `alive()`).

### G1a · Building pieces merged per chunk and material, in Fastest (renderer). PR 4, branch `ticket/090g1a-merge-buildings`

**Goal.** In Fastest each 60 m chunk's building pieces draw as one mesh per material, not one instancer per (key, colourway, sub-mesh), so the hundreds of building calls in view become a few dozen. The windows still light per building, in order, gold for a target. Fast and Sharp keep the instancers.

**How (the architect's choice).**
- **What is merged.** In Fastest, `plan3d.ts`'s building draw bakes each chunk's instances into one indexed `BufferGeometry` per (material, chunk), with `mergeGeometries` after applying each instance matrix. Each instance's `windowLevel` becomes a per-vertex attribute of the same name, so `windowLit`'s shader patch reads it unchanged: `attribute float windowLevel` works for a vertex attribute as for an instanced one.
- **Lighting the windows.** `BuildingsDraw.instances` keeps its shape. For a merged mesh, an entry's `index` becomes the first vertex of that instance's range, plus a `count` (a new optional field). `setBuildingGlow` and `setDimWindows` write every vertex of the range, and mark only that range for upload (`addUpdateRange`), so a flickering building no longer uploads the whole buffer. Instancers keep `count` absent and behave as today.
- **Memory.** Only chunks that can ever come within reach are merged: the chunks that meet the puzzle's frame grown by the rig's furthest pan and zoom-out plus `reachM`. The rest are not built at all in Fastest. They could never be drawn there.
- The builder prints once, in its reply, the merged vertex count and the geometry memory for s06 and P0. Over 150 MB, it stops and reports ("stop 090 G1a").
- **No program compiles in play.** The merged meshes use the materials the instancers used (the window twins included). The merged meshes are not `InstancedMesh`es, so Three compiles a non-instanced variant once, at build. That stays inside "no program compiled after the first frame".
- Picking is unaffected: `pick.ts` tests circuit nodes and wires only. Reach (F2b) treats each merged mesh as a chunk with its bounding sphere. `freezeStatic` covers it.

**Acceptance criteria.**
1. [ ] **The merge.** **test**: 1 case, on a fixture of two box keys and one material, with three instances in two chunks. The result is two meshes, one per chunk. Their vertex count is the instances' sum, and one vertex of each instance stands at its instance's world position.
2. [ ] **The windows by range.** **test**: 1 case: `setBuildingGlow` on a merged fixture writes the level into every vertex of that building's range, and no vertex outside it. It marks an update range covering only that range, and a target's level is written negative, as today.
3. [ ] **Seen and counted.** On Josh's PC, s06, `quality=lowest`, the builder reports `perf=1`'s calls and triangles against PR 2's, and the families line:
   - building calls fall by at least half;
   - the Relight lights each building's windows in order, the target gold;
   - the brownout dip flickers them;
   - the dim windows (`setDimWindows`) are as before;
   - no program compiles after the first frame;
   - Fast is unchanged.

   **browser**.

**Count.** 2 added.

**Files.** `src/render3d/plan3d.ts` (the building draw's merged path), `windows.ts` (`setBuildingGlow` and `setDimWindows` by range only), `cityview.ts` (passing the tier and the merge bounds), `quality.ts` (a `mergeStatic: boolean` setting, true for lowest only), and their tests. **Must not:** `models3d.ts`, `tilecity3d.ts`, `circuitdraw.ts`, `lightrig.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### G1b · Street tiles, dressing and furniture merged per chunk and material, in Fastest (renderer). PR 5, branch `ticket/090g1b-merge-dressing`, after PR 4

**Goal.** In Fastest, F2a's chunked instancers for street tiles, dressing, furniture and traffic also draw as one mesh per (material, chunk), within G1a's merge bounds. Fast and Sharp are unchanged.

**How.** G1a's merge function, reused. These pieces have no window level, so there are no ranges to keep. `dress:escape-code` and F2b's city-wide parts stay as they are.

**Acceptance criteria.**
1. [ ] **test**: 1 case: a dressing fixture with two keys sharing one material in one chunk comes out as one mesh, and the shop glass's own material stays its own mesh.
2. [ ] **Seen and counted** as G1a's criterion 3 for these families. The street furniture and the shop glass are where they were. **browser**.

**Count.** 1 added. **Files.** `src/render3d/models3d.ts` (`dressGroup`'s merged path), `tilecity3d.ts` (the tile instancers' merged path), `cityview.ts` (passing the setting), and their tests. **Must not:** `plan3d.ts` (beyond calling G1a's merge), `windows.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### P · Small props dropped in Fastest (renderer). PR 6, branch `ticket/090p-props`

**Goal.** In Fastest the smallest dressing and furniture (bins, bollards, small signs, litter and the like) are not built, so there are fewer objects, calls and vertices. Nothing the puzzle uses is ever dropped, and Fast and Sharp are unchanged.

**How (the architect's choice).**
- A piece is dropped when its calibrated bounding box's largest side is under **1.0 m**, and it is not a circuit component, a puzzle node's model, a goal building's piece, or a power pole or wire.
- The list is computed at build from `CALIBRATION`, not typed by hand.
- The builder prints the keys dropped and their calls and triangles on s06 once, in its reply.

**Acceptance criteria.**
1. [ ] **test**: 1 case: on a fixture placement list, a 0.6 m key is dropped, a 2 m key is kept, and a 0.4 m circuit component key is kept.
2. [ ] **Seen.** On Josh's PC, s06, `quality=lowest`: the street reads the same at the opening view, and every control, fault and wire of the puzzle is there. **browser**.

**Count.** 1 added. **Files.** `src/render3d/models3d.ts` (the filter where dressing is placed), `quality.ts` (`dropSmallProps`, true for lowest only), `cityview.ts` (passing it), and the test. **Must not:** `src/grid/`, `puzzles/`, the city plan's stages (the plan is unchanged; only the draw skips them).

### J · The HUD's rects measured only when they can have moved (ui). PR 7, branch `ticket/090j-blockers`

**Goal.** In every tier, `main.ts` stops reading the HUD's rects from the page every frame. It reads them only when the ui changed something on screen, on a resize, or when a callout or the tips box opens or closes. The callouts and clicks still avoid the HUD exactly as today.

**How (the architect's choice).**
- `ui.update()` returns whether it wrote to the DOM (true on any text, class or `hidden` change).
- `main.ts` calls `measureBlockers` only on that, on resize, on the tips box's or a callout's change, and on the first frame. It calls `setBlockers` only when the rects differ from the last ones sent.

**Acceptance criteria.**
1. [ ] **test**: 1 case: two `ui.update()` calls with an unchanged state return true then false, and a state change makes the next return true.
2. [ ] **Seen.** On Josh's PC, a callout still keeps clear of the HUD after the parts panel grows on a repair, and the goal list's rows still block clicks under them. **browser**.

**Count.** 1 added. **Files.** `src/ui/index.ts` (`update`'s return), `src/main.ts`, and the test. **Must not:** `src/render3d/`, `src/core/`.

## Acceptance criteria (the ticket as a whole)

- [ ] On Josh's Chromebook, Auto shows "Auto (Fastest)", and s06 holds 30 fps standing still (Q2), read off D2's readout and photographed. **browser** (M2 or the last M).
- [ ] The night city, lit windows in the Relight's order, the gold targets, live pulses and a whole Relight are all there in Fastest. **browser** (R's and G1a's criterion 3).
- [ ] Fast and Sharp are unchanged on Josh's PC (each section's "seen"). **browser**.
- [ ] Every PR adds or rewrites at most 15 test cases (planned: 3, 4, 2, 2, 1, 1, 1). No whole-city test is added: every new case is on a fixture. No existing test is removed except the two rewritten in L1b and the one in L1c.

## Files

By section, above. Across the ticket: `src/render3d/` (renderer), `src/ui/` and `src/main.ts` (ui), `src/core/quality.ts` (lead-architect, L1a), `docs/design/081-F-measurements.md` (main session, M rows).

## Interfaces

- **Written on the cut branch, in `src/core/quality.ts`** (non-breaking, exported through `src/core/index.ts`): `CityDrawTest`, `CITY_DRAW_TESTS`, `RenderTest`, `RENDER_TEST_OFF`, `RenderStats`, `FrameDetails`.
- **L1a, at PR 2's start** (breaking, so with L1b and L1c): `QualityTier` gains `"lowest"`, as above.
- **D1, in `src/render3d/maprender.ts`** (the renderer's file): `MapRenderTest { renderStats(); setRenderTest(test) }`. **D2:** the ui's new dependency `onRenderTest(test: RenderTest): void`, and `setFrameDetails(d: FrameDetails | null)` beside `setFrameRate`.
- **Renderer settings** (`QUALITY_SETTINGS`, the renderer's file): `maxFps`, `overlayMaxRatio` (L1b), `mergeStatic` (G1a), `dropSmallProps` (P).
- **G1a:** `BuildingsDraw.instances`' entries gain an optional `count` (vertices of a merged instance's range).
- **No new dependency.** `EXT_disjoint_timer_query_webgl2` is a browser extension, read where offered.

## Open questions (for Josh, each a card; G1 first). All four answered 29 Nov 2026; see "Josh's answers" at the top

1. **G1 · the ticket.**
   - **Question:** Should ticket 090 start: a menu test that shows where the Chromebook's frame time goes, then a new Fastest graphics tier that cuts draw calls and skips frames when nothing changed?
   - **Header:** 090 G1
   - **Options:**
     - **Approve (Recommended).** PR 1, the menu test, is built first; you read it on the Chromebook before the Fastest tier is built.
     - **Approve test only.** Only PR 1 is built; the tier waits until you have read the numbers.
     - **Change it.** You say what to change and the architect re-cuts the ticket.
2. **Q1 · the tier's name.**
   - **Question:** What should the Graphics menu call the new cheapest tier, below Fast and Sharp, that the Chromebook will pick on Auto?
   - **Header:** Tier name
   - **Options:**
     - **Fastest (Recommended).** The row reads Auto (Fastest), Fastest, Fast, Sharp.
     - **Low power.** The row reads Auto (Low power), Low power, Fast, Sharp.
     - **Simple.** The row reads Auto (Simple), Simple, Fast, Sharp.
3. **Q2 · the bar.**
   - **Question:** What frame rate on the Chromebook, read on stage s06 with the readout, should count as good enough to stop building more of ticket 090?
   - **Header:** 090 bar
   - **Options:**
     - **30 fps standing still (Recommended).** Done when s06 reads about 30 with the camera still; panning may dip.
     - **30 fps when panning too.** Done only when s06 holds 30 while you pan; likely needs every section.
     - **20 fps standing still.** Done sooner, with a choppier game.
4. **Q3 · animation rate in Fastest.**
   - **Question:** In the Fastest tier, when only the moving pulses and sparks change on screen, how many times a second should the city redraw?
   - **Header:** Anim rate
   - **Options:**
     - **15 a second (Recommended).** Pulses still read their direction; half the work of 30. The Relight always runs at 30.
     - **30 a second.** Smoothest; redraws skip only when nothing moves at all.
     - **10 a second.** Least work; pulses visibly step.

**After M1, one more card (the main session raises it with the readings):** the order of PRs 3 to 7, written to the reading rule under M1.

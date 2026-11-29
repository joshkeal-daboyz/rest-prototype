# 090 · A Fastest tier for the Chromebook

owner: renderer (D1, G1a, L1b, G1b, P, R), ui (D2, L1c), lead-architect (L1a)
status: building (approved: G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"). PR 1 (D1 + D2) merged as #181. Re-cut 29 Nov 2026 on the Surface's M1 readings: J dropped, the rest reordered, the merges widened to Fast.
branch: ticket/090-mali-tier (the cut), ticket/090-recut-order (this re-cut); one branch per PR below

## Josh's answers (29 Nov 2026, on cards, relayed by the main session)

- **G1:** "Approve (Recommended)". PR 1, the readout, is built first; Josh reads it on the Chromebook before the tier is built.
- **Q1, the tier's name:** "Fastest (Recommended)".
- **Q2, the bar:** "30 fps standing still (Recommended)".
- **Q3, the animation rate in Fastest:** "15 a second (Recommended)".
- **The Chromebook readings (M1):** not taken. Josh, in chat: **"The Chromebook is acting up. Just continue with the development"**. M1 was read on the Surface instead (below).
- **The order card after M1.** The main session proposed: (1) the Fastest tier with buildings merged into far fewer draw calls, (2) streets and furniture merged, (3) small props dropped, (4) frames skipped when nothing changes; J dropped, since it costs about 1 ms. Josh first answered "Wait for Chromebook", then in chat "Just continue with the development", so the order stands.
- **Where merging applies:** "Fast and Fastest (Recommended)". The draw-call merges (G1a, G1b) apply to Fast too, so the Surface on Auto speeds up with no setting change. Sharp is unchanged.
- **The stop rule:** kept at the bar, "30 fps standing still", now read on the Surface, since the Chromebook is out.
- **Q4, which tier the Surface's bar reading counts in:** "Fastest, Auto noted (Recommended)". From PR 3 on, each Surface reading is photographed in Fastest and in Auto (Fast); the bar counts in Fastest.
- **Q5, the Chromebook's reading:** "Close on the Surface (Recommended)". 090 is done on the Surface's reading; the Chromebook is read when it works, and a new ticket is cut if it is under 30.

## Why

Josh, 29 Nov 2026: **"Fast mode did not help the chrome book. It's running at 5 FPS."** It is 5 fps all the time, on every stage, with the camera still or moving. Auto picks Fast there, because `LOW_GPU` in `src/render3d/quality.ts` matches "Mali".

**The device (from its `chrome://gpu`).** ARM Mali-G52 (MediaTek, ChromeOS "corsola"). WebGL is hardware accelerated through ANGLE on OpenGL ES 3.2, not SwiftShader, with the passthrough command decoder and the driver workaround `msaa_is_slow`. The screen is 1536 x 864 CSS px at device pixel ratio 1.25 (a 1920 x 1080 panel) at 60 Hz. The CPU is a low-end ARM (Cortex-A55/A76 class).

**It is not the pixels.** Josh shrank the Chrome window to about a quarter of the screen with the readout on. His answer on a card: **"Little change"** (still about 5 to 8 fps). The cost is paid per frame, whatever the window's size.

### M1, as taken: the Surface (29 Nov 2026)

Josh, on the Surface (Intel UHD 615), s06, Auto (Fast), 1368 x 912 device px, camera still, before power. The GPU timer is not offered there (`gpu -`).

| State | fps | frame | script | wait | draw (render, overlay) | calls | tris |
| --- | --- | --- | --- | --- | --- | --- | --- |
| City All, Overlay On | 20 | 50 ms | 24 ms | 26 ms | 24 (23, 1) | 1,132 | 1.55 M |
| City Puzzle only | 60 | 17 ms | 10 ms | 7 ms | 9 (8, 1) | 47 | 0.19 M |
| Puzzle only, Overlay Off | 60 | 17 ms | 10 ms | 7 ms | — (render 9, overlay 0) | 47 | — |
| City Off | 60 | 17 ms | 2 ms | 15 ms | — (render 0, overlay 1) | 0 | — |

The panning row was not taken. The main session writes these rows into `docs/design/081-F-measurements.md` under "090 M1 (Surface)".

**The reading (M1's rule, "City Off gives most of the frame back, and Puzzle only gives back a lot").** The scenery city is the whole cost:
- **Script is gl.render's submission.** Script falls from 24 to 2 ms with the city off, and `render` alone is 23 of it, so the JavaScript cost is Three walking and issuing about 1,100 draw calls, not the game's own per-frame work. That is G1a and G1b (fewer calls).
- **Wait is the GPU on 1.55 M triangles.** It is 26 ms with the city, 7 ms with only the puzzle's chunks (0.19 M). Merging cuts calls, not triangles, so the wait is cut by fewer triangles: Fastest's shorter reach (L1b) and the dropped props (P). Puzzle only, at 60 fps, shows a reach near the frame is enough.
- **The overlay and the rest of the frame's JavaScript are cheap.** The overlay costs 1 ms; with the city off the whole script is 2 ms. So J (`measureBlockers`, about 1 ms) is **dropped**, and L1b no longer lowers the overlay's pixel ratio.
- The pixel levers stay held: nothing here points at fill.

The Surface is about four times the Chromebook's speed (20 fps against 5), so the Chromebook needs every PR below; the Surface may reach the bar sooner.

**What the look must keep.** No Decided rule in the brief's "Rules carried over" is about drawing, and none changes here. "The Relight can't be interrupted" binds the frame cap and on-demand drawing below: the Relight's clock runs on play's `dt` and is never paused, skipped or cut short, and every frame during it is drawn. Josh's own 081 calls also hold in every tier, because they are the game's look, not a tier's:
- the city is at night (085: a production build is always night);
- a building's windows light when current reaches it (081 L1), in the lamps' Relight order with the flare and the brownout dip;
- a target building burns gold (081 W3);
- live drops glow and pulses move away from the feed;
- the overlay's icons and labels stay sharp and readable.

**Fast's look must not change.** G1a and G1b now run in Fast, which Alice's Surface and every Intel UHD machine pick on Auto. In Fast they may change how the city is submitted, never what it looks like: the same pieces, materials, positions, windows and reach. P and R stay Fastest only, because they change what is drawn or when.

A section that would break one of these stops and reports.

## Goal

On Josh's Chromebook (Mali-G52), the game picks a new lowest tier, **Fastest**, by itself, and s06 plays at the bar, **30 fps standing still** (Q2), with the night city, its lit windows, the gold targets and the Relight intact. On the way, the Surface on Auto (Fast) gets faster with no setting changed and no change in look, because the city's buildings, streets and furniture are drawn in far fewer calls. Sharp is unchanged on Josh's PC.

## Sections and PRs, in order

| PR | Sections | Owner | Branch | After | Cases |
| --- | --- | --- | --- | --- | --- |
| 1 | **D1**, **D2**: the readout | renderer, ui | `ticket/090d-device-test` | G1 | **done, #181** |
| — | **M1**: taken on the Surface (above) | Josh | | | **done** |
| 2 | **G1a** building pieces merged per chunk and material, in Fast and Fastest | renderer | `ticket/090g1a-merge-buildings` | main now | 2 added |
| 3 | **L1a** the tier in core; **L1b** Fastest chosen and set; **L1c** the Graphics row and the frame cap | lead-architect, renderer, ui, one branch | `ticket/090l1-fastest` | main now (parallel with PR 2) | 3 rewritten, 1 added |
| 4 | **G1b** street tiles, dressing and furniture merged per chunk and material, in Fast and Fastest | renderer | `ticket/090g1b-merge-dressing` | PR 2 | 1 added |
| 5 | **P** small props dropped, in Fastest | renderer | `ticket/090p-props` | PR 3 and PR 4 | 1 added |
| 6 | **R** the frame drawn only when something changed, in Fastest | renderer | `ticket/090r-on-demand` | PR 3 | at most 2 added |
| — | ~~J~~ the HUD's rects measured only when they can have moved | | | | **dropped** (M1: about 1 ms) |

**What can be built at once.** Each pair below touches no file in common (tests included), so the two branches can be built side by side and merged in either order:
- **PR 2 (G1a) and PR 3 (L1):** G1a is `plan3d.ts`, `windows.ts`, `cityview.ts`, a new `merge.ts`, and their tests. L1 is `src/core/quality.ts`, `src/render3d/quality.ts`, `title3d.ts`, `src/ui/quality.ts`, `src/main.ts`, and their tests. For this, G1a's on-switch is `mergesStatic(tier)` in `merge.ts`, not a field in `QUALITY_SETTINGS` (so widening the tier cannot break it), and L1b no longer touches `cityview.ts`.
- **PR 4 (G1b) and PR 3 (L1):** G1b is `merge.ts`, `plan3d.ts`, `models3d.ts`, `tilecity3d.ts`, and their tests.
- **PR 4 (G1b) and PR 6 (R):** R is `cityview.ts` and a new `ondemand.ts`, and G1b does not touch `cityview.ts` (G1a already passes the merge bounds through `plan3dGroups` and takes merged meshes into the reach).
- **PR 5 (P) and PR 6 (R):** P is `plan3d.ts`, `quality.ts`, a new `props.ts`, and its test.

**Not in parallel:** G1b after G1a (it reuses G1a's merge and options); P after G1b (both edit `plan3d.ts`) and after L1 (it needs the `lowest` tier and edits `quality.ts`); R after L1 (it needs the `lowest` tier). With two builders: G1a and L1 together, then G1b and R together, then P.

**The stop at the bar (Q2: "30 fps standing still", read on the Surface).** After each PR from 2 on merges, in an itch build, Josh reads M1's protocol on the Surface: s06 before power, camera still, City All, Overlay On, "Show details" on, photographed after 5 seconds. Before PR 3 the reading is on Auto (Fast); from PR 3 on, it is photographed in Fastest and in Auto (Fast), and the bar counts in Fastest (Q4). When s06 holds 30 fps standing still, the PRs not yet started are not started, and the main session asks Josh on a card whether to stop or go on. When the Chromebook works again, the same reading is taken on it; 090 does not wait for it (Q5).

**Not cut, held (the pixel levers).** Cheaper materials in Fastest (`MeshLambertMaterial` clones carrying the window shader's patch) and fewer street lights (0, with ground glow pools in their place) are per pixel, and neither M1 nor the quarter-window answer points at pixels. If a reading after R still shows a large wait with few calls and few triangles, the architect cuts them as their own sections and asks Josh about the street lights then, since the spill on the street is his 081 W2 look.

No GDD rule, grid rule or city-grammar rule changes, so there is no `pipeline-designer` pre-check and no `tickets/rules-coverage.md` row moves. No stage, city number or puzzle file changes. **No new dependency** (`BufferGeometryUtils.mergeGeometries` is already imported from three's examples in `windows.ts`).

---

### D1 · The view measures itself and obeys the test switches (renderer). PR 1, branch `ticket/090d-device-test`, first (done, #181)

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

### D2 · The test rows and the detailed readout (ui). PR 1, after D1 on the same branch (done, #181)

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

### M1 · Josh reads the Chromebook (protocol; taken on the Surface instead, see "M1, as taken" above)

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

### G1a · Building pieces merged per chunk and material, in Fast and Fastest (renderer). PR 2, branch `ticket/090g1a-merge-buildings`, from main now

**Goal.** In Fast (and in Fastest, once PR 3 adds it), each 60 m chunk's building pieces draw as one mesh per material, not one instancer per (key, colourway, sub-mesh), so the hundreds of building calls in view become a few dozen. The Surface on Auto gets faster with nothing changed in the menu and nothing changed on screen: the same pieces, materials, positions and reach, and the windows still light per building, in order, gold for a target. Sharp keeps the instancers.

**How (the architect's choice).**
- **The switch.** A new file `src/render3d/merge.ts` holds `mergesStatic(tier: QualityTier): boolean`, true for every tier but `"high"` (Josh: "Fast and Fastest"). It is a function of the tier, not a `QUALITY_SETTINGS` field, so L1's new `lowest` tier gets it with no edit here and the two PRs share no file.
- **What reaches the build.** `plan3dGroups` gains a 9th optional parameter, `opts?: PlanDrawOptions` (in `plan3d.ts`): `{ tier: QualityTier; mergeBounds: ReachKeep | null }`. Only the play view (`createCityPlayRenderer3d`) passes it; every other caller (tests, the era and plan views, the title) passes nothing and draws as today. Merging happens when `mergesStatic(opts.tier)` and `mergeBounds` is not null.
- **The bounds.** `cityview.ts` computes `mergeBounds` once per build: the puzzle's frame, grown by the rig's furthest pan and the ground its furthest zoom-out can see, plus the tier's `reachM` (120 m in Fast). A chunk outside it can never come within reach, so in a merging tier it is not built at all. A chunk inside is merged.
- **What is merged.** For each (material, chunk) inside the bounds, `merge.ts` bakes the instances into one indexed `BufferGeometry` with `mergeGeometries`, after applying each instance matrix. Only opaque materials are merged; a material with `transparent` true keeps its instancer, so blending order is unchanged. A colourway is its own material (081 F1a), so colourways never mix. Each instance's `windowLevel` becomes a per-vertex attribute of the same name, so `windowLit`'s shader patch reads it unchanged: `attribute float windowLevel` works for a vertex attribute as for an instanced one.
- **Lighting the windows.** `BuildingsDraw.instances` keeps its shape. For a merged mesh, an entry's `index` becomes the first vertex of that instance's range, plus a `count` (a new optional field). `setBuildingGlow` and `setDimWindows` write every vertex of the range, and mark only that range for upload (`addUpdateRange`), so a flickering building no longer uploads the whole buffer. Instancers keep `count` absent and behave as today.
- **The reach.** Each merged mesh carries `userData.reachChunk = true`, and `collectReach`'s `take` accepts it as it accepts a chunked instancer, with its bounding sphere. That covers G1b's merged meshes too, so G1b need not touch `cityview.ts`. `__restFamilies()` counts a merged mesh in its family, so criterion 3 can be counted. `freezeStatic` covers the meshes.
- **Memory.** The builder prints once, in its reply, the merged vertex count and the geometry memory for s06 and P0 in Fast (the larger reach). Over 150 MB, it stops and reports ("stop 090 G1a").
- **No program compiles in play.** The merged meshes use the materials the instancers used (the window twins included). They are not `InstancedMesh`es, so Three compiles a non-instanced variant once, at build. That stays inside "no program compiled after the first frame".
- Picking is unaffected: `pick.ts` tests circuit nodes and wires only.

**Acceptance criteria.**
1. [ ] **The merge.** **test**: 1 case (new `merge.test.ts`), on a fixture of two box keys and one opaque material, with three instances in two chunks, and a third key with a transparent material. The result is two meshes, one per chunk, with a vertex count that is the instances' sum and one vertex of each instance at its instance's world position; the transparent key stays an instancer; `mergesStatic` is false for `"high"` and true for `"low"`.
2. [ ] **The windows by range.** **test**: 1 case (in `windows.test.ts`): `setBuildingGlow` on a merged fixture writes the level into every vertex of that building's range, and no vertex outside it. It marks an update range covering only that range, and a target's level is written negative, as today.
3. [ ] **Fast looks the same, in fewer calls.** On Josh's PC, s06, `quality=low` with `perf=1`, on `main` and on the branch, from the same three cameras (the opening view, the furthest zoom-out, and a pan to the rig's edge). The builder reports calls, triangles and the families line for each:
   - building calls fall by at least half;
   - triangles drawn are the same as on `main` within 1%: the same pieces are drawn;
   - the screenshots match by eye, with the fog's edge where it was;
   - the Relight lights each building's windows in order, the target gold, and the brownout dip flickers them;
   - the dim windows (`setDimWindows`) are as before;
   - no program compiles after the first frame;
   - Sharp (`quality=high`) gives the same calls and triangles as on `main`.

   **browser**.
4. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface on Auto (Fast). **browser** (Josh; the main session records the row under "090 after G1a").

**Count.** 2 added.

**Files.** `src/render3d/merge.ts` (new: `mergesStatic`, the merge), `merge.test.ts` (new), `plan3d.ts` (`PlanDrawOptions`, the building draw's merged path, skipping chunks outside the bounds), `windows.ts` (`setBuildingGlow` and `setDimWindows` by range only), `windows.test.ts`, `cityview.ts` (the bounds, passing `opts`, `take`, the families count). **Must not:** `quality.ts` and `quality.test.ts` (L1 is in them), `title3d.ts`, `models3d.ts`, `tilecity3d.ts`, `circuitdraw.ts`, `lightrig.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### L1a · The Fastest tier in core (lead-architect). PR 3, branch `ticket/090l1-fastest`, committed at the branch's start

Written when the branch is made, not on the cut branch: widening the tier type breaks the `Record<QualityTier, ...>` tables in `src/render3d/quality.ts` and `src/ui/quality.ts`, so it lands in the same PR as L1b and L1c that fill them. The exact change to `src/core/quality.ts`:
- `export type QualityTier = "lowest" | "low" | "high";` (`lowest` is Fastest);
- `QUALITY_TIERS = ["lowest", "low", "high"]`;
- `isQualityTier` accepts `"lowest"`;
- `QUALITY_STORAGE_KEY` and `QUALITY_PARAM` stay. A build before this one reads a stored `"lowest"` as Auto.

The id is `lowest`; the player word is "Fastest" (Q1). G1a's `mergesStatic` is a function of the tier, so `lowest` merges with no edit to `merge.ts`.

### L1b · Fastest chosen and set (renderer). PR 3, after L1a

**Goal.** A Mali, Adreno or PowerVR GPU, or a software renderer, gets Fastest on Auto. `quality=lowest` forces it. Fastest has Fast's per-pixel savings and a shorter reach, and is capped at 30 frames a second. Intel UHD and HD Graphics (the Surface) stay Fast, and everything else stays Sharp.

**How (the architect's choice).**
- `LOW_GPU` loses the mobile and software names. A new `LOWEST_GPU = /\bMali\b|\bAdreno\b|PowerVR|SwiftShader|llvmpipe|Microsoft Basic Render/i` is tested first, with reason `gpu`.
- Memory at most 4 GB stays `low`. A Chromebook's `deviceMemory` is not a reliable mark of its GPU, and the GPU string is read first anyway.
- `QUALITY_SETTINGS` gains `lowest` and one field on every tier: `maxFps`, `Infinity` for high and low, 30 for lowest.
- Lowest's values: `maxPixelRatio` 1, `antialias` false and `streetLightsMax` 8, as Fast; `reachM` **60**, with F2b's fog from 0.6 x reach. M1's Puzzle only row (0.19 M triangles, 60 fps on the Surface) is why a reach near the frame is the triangle lever. The furthest zoom-out still meets F2b's rule that the puzzle's frame is always kept.
- The pixel ratio stays at 1, not below, and the overlay's ratio is unchanged: M1 put the overlay at 1 ms, so the earlier `overlayMaxRatio` is **dropped**, and with it L1b's edit to `cityview.ts`.
- `maxFps` is read by main.ts (L1c). The view does not cap itself.
- `perf=1`'s first line already prints `quality.tier`, so it names `lowest` with no edit.

**Acceptance criteria.**
1. [ ] **The choice.** **test**: rewrite `quality.test.ts`'s first case (1 rewritten):
   - the Chromebook's string `ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)` is `lowest/gpu`, and so are an Adreno, a PowerVR and a SwiftShader string;
   - UHD 615 and the Laptop Go stay `low/gpu`, and Iris and RTX stay `high/default`;
   - memory 4 stays `low/memory`, and an address `lowest` beats a saved `high`.
2. [ ] **The address.** **test**: rewrite the address case (1 rewritten): `?quality=lowest` is lowest, and the old values still read as before.
3. [ ] **Seen.** On Josh's PC, s06, `quality=lowest`:
   - the city ends in fog about a block past the district;
   - the puzzle's whole frame is drawn at the furthest zoom-out;
   - `perf=1` names `quality=lowest`, and its triangles are well under Fast's;
   - no program compiles after the first frame;
   - Fast and Sharp look as on `main`.

   **browser**.

**Files.** `src/render3d/quality.ts`, `quality.test.ts`, and `title3d.ts` (only if the new field needs it). **Must not:** `cityview.ts`, `merge.ts`, `windows.ts`, `lightrig.ts`, `plan3d.ts` (G1a may be in them), `src/ui/`, `src/main.ts`.


### L1c · The Graphics row names Fastest, and the frame cap (ui). PR 3, after L1b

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
3. [ ] **Seen, in the itch build.** On Josh's PC with Fastest chosen, the readout holds at about 30. A Relight on s01 runs its whole course and the win splash comes when it did. Fast still reads its uncapped rate. **browser**.
4. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface, in Fastest, with Auto (Fast) noted (Q4). **browser** (Josh; recorded under "090 after L1").

**Count (PR 3).** 3 rewritten, 1 added.

**Files.** `src/ui/quality.ts`, its test, `src/ui/index.ts` (only if the row's layout needs it), `src/main.ts` (the cap). **Must not:** `src/render3d/`, `src/core/`.

### G1b · Street tiles, dressing and furniture merged per chunk and material, in Fast and Fastest (renderer). PR 4, branch `ticket/090g1b-merge-dressing`, after PR 2

**Goal.** In Fast and Fastest, F2a's chunked instancers for street tiles, dressing, furniture and traffic also draw as one mesh per (material, chunk), within G1a's merge bounds. Fast looks exactly as before. Sharp is unchanged.

**How.** G1a's merge function in `merge.ts`, reused (widened if these pieces need it). `plan3dGroups` hands its `opts` on to `tileGroupOf` and `dressGroup` (and the traffic draw). These pieces have no window level, so there are no ranges to keep. Transparent materials (the shop glass among them) keep their instancers, as in G1a. `dress:escape-code` and F2b's city-wide parts (the `CITY_WIDE` set) stay as they are. Each merged mesh carries `userData.reachChunk = true`, so G1a's `take` picks it up with no edit to `cityview.ts`.

**Acceptance criteria.**
1. [ ] **test**: 1 case: a dressing fixture with two keys sharing one opaque material in one chunk comes out as one mesh, a transparent key stays its own instancer, and with `opts` absent the fixture comes out as today's instancers.
2. [ ] **Seen and counted** as G1a's criterion 3 for these families (Fast on `main` against the branch, the same three cameras): their calls fall by at least half, triangles are the same within 1%, the screenshots match, and the street furniture and the shop glass are where they were. Sharp is the same as on `main`. **browser**.
3. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface (Auto (Fast) before PR 3 is in; after it, Fastest with Auto noted, Q4). **browser** (Josh; recorded under "090 after G1b").

**Count.** 1 added. **Files.** `src/render3d/merge.ts`, `merge.test.ts`, `plan3d.ts` (handing `opts` on), `models3d.ts` (`dressGroup`'s merged path), `tilecity3d.ts` (the tile instancers' merged path), and their tests. **Must not:** `cityview.ts` (R may be in it), `quality.ts`, `windows.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### P · Small props dropped in Fastest (renderer). PR 5, branch `ticket/090p-props`, after PR 3 and PR 4

**Goal.** In Fastest the smallest dressing and furniture (bins, bollards, small signs, litter and the like) are not built, so there are fewer objects, calls and triangles. Nothing the puzzle uses is ever dropped. Fast and Sharp are unchanged (Fast's look must not change).

**How (the architect's choice).**
- `QUALITY_SETTINGS` gains `dropSmallProps`: false for high and low, true for lowest.
- A new pure `src/render3d/props.ts` decides which keys are small: a piece is dropped when its calibrated bounding box's largest side is under **1.0 m**, and it is not a circuit component, a puzzle node's model, a goal building's piece, or a power pole or wire. The list is computed at build from `CALIBRATION`, not typed by hand.
- `plan3dGroups` filters the dressing and furniture placements before `dressGroup` when `QUALITY_SETTINGS[opts.tier].dropSmallProps`. The plan itself is unchanged; only the draw skips them.
- The builder prints the keys dropped and their calls and triangles on s06 once, in its reply.

**Acceptance criteria.**
1. [ ] **test**: 1 case (new `props.test.ts`): on a fixture placement list, a 0.6 m key is dropped, a 2 m key is kept, and a 0.4 m circuit component key is kept.
2. [ ] **Seen.** On Josh's PC, s06, `quality=lowest`: the street reads the same at the opening view, every control, fault and wire of the puzzle is there, and `perf=1`'s triangles fall against PR 4's. `quality=low` gives the same calls and triangles as before P. **browser**.
3. [ ] **The Surface.** After merge, the stop's protocol on the Surface in Fastest. **browser** (Josh).

**Count.** 1 added. **Files.** `src/render3d/props.ts` (new), `props.test.ts` (new), `plan3d.ts` (the filter), `quality.ts` (`dropSmallProps`). **Must not:** `cityview.ts` (R may be in it), `models3d.ts`, `tilecity3d.ts`, `merge.ts`, `src/grid/`, `puzzles/`, `src/ui/`, `src/main.ts`, `src/core/`.

### R · In Fastest the frame is drawn only when something changed (renderer). PR 6, branch `ticket/090r-on-demand`, after PR 3

**Goal.** In Fastest, when nothing on screen has changed, the city is not drawn again and the overlay is not repainted. While only animations run (pulses, the idle pulse, sparks, flicker, the cue), they are drawn at **15 a second** (Q3), not at 30. Every frame of the Relight is drawn at the full 30. Fast and Sharp draw every frame as today. M1 puts the cost in `gl.render`, so a frame not drawn saves almost all of it.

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
- R applies in Fastest only. Fast and Sharp still draw every frame, so the Surface on Auto and Josh's PC are unchanged.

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
4. [ ] **The Surface.** After merge, the stop's protocol on the Surface in Fastest. **browser** (Josh).

**Count.** At most 2 added (the builder may split criterion 1's table in two). **Files.** `src/render3d/cityview.ts` and a new pure `src/render3d/ondemand.ts` with its test. **Must not:** `src/main.ts` (it keeps calling `draw` every frame, and the view decides), `quality.ts`, `plan3d.ts`, `merge.ts`, `models3d.ts`, `tilecity3d.ts` (G1b or P may be in them), `src/ui/`, `src/core/`, `windows.ts`, `fx.ts` (read whether particles are alive through its existing `alive()`).

### J · dropped

Josh's order card after M1 dropped it: M1 puts the whole script at 2 ms with the city off, and `measureBlockers` at about 1 ms. Nothing of it is built. Its letter is not reused.

## Acceptance criteria (the ticket as a whole)

- [ ] On the Surface, s06 holds 30 fps standing still (Q2), read off D2's readout and photographed, in Fastest, with Auto (Fast) noted (Q4). 090 closes on this (Q5). **browser** (the last Surface reading).
- [ ] On the Chromebook, when it works again, Auto shows "Auto (Fastest)" and its s06 reading is recorded; 090 does not wait for it, and a new ticket is cut if it is under 30 (Q5). **browser**, after 090.
- [ ] The night city, lit windows in the Relight's order, the gold targets, live pulses and a whole Relight are all there in Fast and in Fastest. **browser** (G1a's, G1b's and R's seen criteria).
- [ ] Fast looks as on `main` (G1a's and G1b's screenshots and triangle counts), and Sharp draws as on `main` (each section's "seen"). **browser**.
- [ ] Every PR adds or rewrites at most 15 test cases (planned: PR 1 3, done; PR 2 2; PR 3 4; PR 4 1; PR 5 1; PR 6 2). No whole-city test is added: every new case is on a fixture. No existing test is removed except the three rewritten in L1b and L1c.

## Files

By section, above. Across the ticket: `src/render3d/` (renderer), `src/ui/` and `src/main.ts` (ui), `src/core/quality.ts` (lead-architect, L1a), `docs/design/081-F-measurements.md` (main session, the Surface and Chromebook rows).

## Interfaces

- **Written on the cut branch, in `src/core/quality.ts`** (merged in #181): `CityDrawTest`, `CITY_DRAW_TESTS`, `RenderTest`, `RENDER_TEST_OFF`, `RenderStats`, `FrameDetails`.
- **L1a, at PR 3's start** (breaking, so with L1b and L1c): `QualityTier` gains `"lowest"`, as above.
- **G1a, in the renderer's own files** (not core, since only `src/render3d/` uses them): `mergesStatic(tier: QualityTier): boolean` in a new `merge.ts`; `PlanDrawOptions { tier: QualityTier; mergeBounds: ReachKeep | null }` as `plan3dGroups`'s 9th optional parameter; `BuildingsDraw.instances`' entries gain an optional `count`; merged meshes carry `userData.reachChunk = true`.
- **Renderer settings** (`QUALITY_SETTINGS`): `maxFps` (L1b), `dropSmallProps` (P). The earlier `overlayMaxRatio` and `mergeStatic` fields are dropped (M1; and G1a's switch is `mergesStatic`).
- **No new dependency.**

## Open questions (for Josh, each a card). All answered 29 Nov 2026; see "Josh's answers" at the top

G1, Q1, Q2 and Q3 were answered 29 Nov 2026 (see "Josh's answers" at the top); their cards are in this file's history. Q4 and Q5, from the re-cut, were answered the same day on one card ("Fastest, Auto noted (Recommended)" and "Close on the Surface (Recommended)"); kept below as asked:

4. **Q4 · which tier the Surface's bar reading uses.**
   - **Question:** For ticket 090's stop at 30 fps on stage s06, once the Fastest tier exists, which Graphics setting should the Surface's reading count in?
   - **Header:** 090 reading
   - **Options:**
     - **Fastest, Auto noted (Recommended).** You photograph both; the bar counts in Fastest, the Chromebook's stand-in, and Auto (Fast) is kept to show the Surface's own gain.
     - **Auto (Fast) only.** The bar is the Surface's own play; P and R are Fastest only and can't move it, so the Chromebook may be left short.
     - **Fastest only.** One photo per reading; you won't see what Fast alone gained.
5. **Q5 · the Chromebook's reading.**
   - **Question:** When the Chromebook works again, should ticket 090 wait for its own s06 frame-rate reading before it is marked done?
   - **Header:** Chromebook
   - **Options:**
     - **Close on the Surface (Recommended).** 090 is done on the Surface's reading; the Chromebook is read when it works, and a new ticket is cut if it is under 30.
     - **Wait for the Chromebook.** 090 stays open after its last PR until the Chromebook's reading is in.

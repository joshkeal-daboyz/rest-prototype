# 090 · A Fastest tier for the Chromebook

owner: renderer (D1, G1a, L1b, G1b, P, R), ui (D2, L1c), lead-architect (L1a)
status: done (closed 29 Nov 2026 by the stop rule; Josh, on a card: "Close 090 (Recommended)"). Approved: G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)". Merged: PR 1 (D1 + D2) as #181, PR 3 (L1a, L1b, L1c) as #182, PR 6 (R) as #184, PR 2 (G1a, re-cut 29 Nov 2026 and rebuilt in place) as #183. Dropped: J (after M1), G1b and P (at the close). See "The close" below.
branch: ticket/090-mali-tier (the cut), ticket/090-recut-order (this re-cut); one branch per PR below

## Josh's answers (29 Nov 2026, on cards, relayed by the main session)

- **G1:** "Approve (Recommended)". PR 1, the readout, is built first; Josh reads it on the Chromebook before the tier is built.
- **Q1, the tier's name:** "Fastest (Recommended)".
- **Q2, the bar:** "30 fps standing still (Recommended)".
- **Q3, the animation rate in Fastest:** "15 a second (Recommended)".
- **The Chromebook readings (M1):** not taken. Josh, in chat: **"The Chromebook is acting up. Just continue with the development"**. M1 was read on the Surface instead (below).
- **The order card after M1.** The main session proposed: (1) the Fastest tier with buildings merged into far fewer draw calls, (2) streets and furniture merged, (3) small props dropped, (4) frames skipped when nothing changes; J dropped, since it costs about 1 ms. Josh first answered "Wait for Chromebook", then in chat "Just continue with the development", so the order stands.
- **Where merging applies:** "Fast and Fastest (Recommended)". The draw-call merges (G1a, G1b) apply to Fast too, so the Surface on Auto speeds up with no setting change. High is unchanged.
- **The stop rule:** kept at the bar, "30 fps standing still", now read on the Surface, since the Chromebook is out.
- **Q4, which tier the Surface's bar reading counts in:** "Fastest, Auto noted (Recommended)". From PR 3 on, each Surface reading is photographed in Fastest and in Auto (Fast); the bar counts in Fastest.
- **Q5, the Chromebook's reading:** "Close on the Surface (Recommended)". 090 is done on the Surface's reading; the Chromebook is read when it works, and a new ticket is cut if it is under 30.
- **The high tier's word (in chat):** "Shave the verbaige to \"High\"". The Graphics row reads Auto, Fastest, Fast, High (built in #182); this ticket says High where it said Sharp.
- **G1a's re-cut (on a card, after the first build stopped at 413 MB with nothing combined):** "Re-cut that way (Recommended)". The option read: "The architect re-cuts G1a: identical materials shared, then a batched mesh per shared material; #183 is closed or rebuilt." The architect's choice is rebuilt, in place on #183 (see G1a).

## The close (29 Nov 2026)

**The bar reading, after L1 (#182), R (#184) and G1a (#183).** Josh's photo, 29 Nov 2026: Surface (Intel UHD 615), s06 before power, camera still, City All, Overlay On, **Fastest chosen by hand**, window 1280 x 720 device px:

| fps | frame | script | wait | draw (render, overlay) | calls | tris |
| --- | --- | --- | --- | --- | --- | --- |
| **30** | 33 ms | 7 ms | 26 ms | 13 (11, 0) | 0 | 0.00 M |

- The 0 calls and 0.00 M triangles are a skipped frame: R draws only on change, so the readout caught a frame with nothing drawn. The wait is the 30 fps cap (L1c), not the GPU.
- Josh: **"Massive boost on the surface"**. Against M1 (20 fps, script 24 ms, render 23 ms, in Fast), s06 now holds the bar, 30 fps standing still (Q2), in Fastest (Q4).
- **Fast (Auto) was not re-read** on the Surface after G1a, so Q4's "Auto noted" half has no row.

**Josh's answers at the close (29 Nov 2026, on cards, relayed by the main session).**
- Asked which device the reading was on: **"The Surface"**.
- Asked whether to close 090 by the stop rule: **"Close 090 (Recommended)"**. The PRs not yet started are dropped: PR 4, **G1b** (street tiles, dressing and furniture batched), and PR 5, **P** (small props in Fastest). A new ticket can batch streets and furniture if Fast on the Surface still feels slow.
- **The Chromebook was not read.** Josh: "The Chromebook is acting up. Just continue with the development", and earlier, on Q5, "Close on the Surface (Recommended)". Its reading is taken when it works; a new ticket is cut if it is under 30.

**For a follow-up (not fixed in 090).** The Graphics row's Auto label names the page's tier in use, `r3d.pageQuality().tier`, which includes a saved hand choice. So with Fastest picked by hand it reads "Auto (Fastest)" on a machine where Auto alone would pick Fast (the Surface). The label should name what Auto alone would pick.

The reading is also in `docs/design/081-F-measurements.md` under "090 after G1a (Surface)".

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

On Josh's Chromebook (Mali-G52), the game picks a new lowest tier, **Fastest**, by itself, and s06 plays at the bar, **30 fps standing still** (Q2), with the night city, its lit windows, the gold targets and the Relight intact. On the way, the Surface on Auto (Fast) gets faster with no setting changed and no change in look, because the city's buildings, streets and furniture are drawn in far fewer calls. High is unchanged on Josh's PC.

## Sections and PRs, in order

| PR | Sections | Owner | Branch | After | Cases |
| --- | --- | --- | --- | --- | --- |
| 1 | **D1**, **D2**: the readout | renderer, ui | `ticket/090d-device-test` | G1 | **done, #181** |
| — | **M1**: taken on the Surface (above) | Josh | | | **done** |
| 2 | **G1a** building pieces drawn as one batch per shared material, in Fast and Fastest (re-cut 29 Nov) | renderer | `ticket/090g1a-merge-buildings` (#183) | main now | **done, #183** |
| 3 | **L1a** the tier in core; **L1b** Fastest chosen and set; **L1c** the Graphics row and the frame cap | lead-architect, renderer, ui, one branch | `ticket/090l1-fastest` | main now (parallel with PR 2) | **done, #182** |
| 4 | **G1b** street tiles, dressing and furniture merged per chunk and material, in Fast and Fastest | renderer | `ticket/090g1b-merge-dressing` | PR 2 | **dropped** (the close) |
| 5 | **P** small props dropped, in Fastest | renderer | `ticket/090p-props` | PR 3 and PR 4 | **dropped** (the close) |
| 6 | **R** the frame drawn only when something changed, in Fastest | renderer | `ticket/090r-on-demand` | PR 3 | **done, #184** |
| — | ~~J~~ the HUD's rects measured only when they can have moved | | | | **dropped** (M1: about 1 ms) |

**What can be built at once.** Each pair below touches no file in common (tests included), so the two branches can be built side by side and merged in either order:
- **PR 2 (G1a) and PR 3 (L1):** G1a is `plan3d.ts`, `windows.ts`, `cityview.ts`, a new `merge.ts`, and their tests. L1 is `src/core/quality.ts`, `src/render3d/quality.ts`, `title3d.ts`, `src/ui/quality.ts`, `src/main.ts`, and their tests. For this, G1a's on-switch is `mergesStatic(tier)` in `merge.ts`, not a field in `QUALITY_SETTINGS` (so widening the tier cannot break it), and L1b no longer touches `cityview.ts`.
- **PR 4 (G1b) and PR 3 (L1):** G1b is `merge.ts`, `plan3d.ts`, `models3d.ts`, `tilecity3d.ts`, and their tests.
- **PR 4 (G1b) and PR 6 (R):** R is `cityview.ts` and a new `drawdue.ts`, and G1b does not touch `cityview.ts` (G1a already passes the merge bounds through `plan3dGroups` and takes the batches' reach entries into the reach).
- **PR 5 (P) and PR 6 (R):** P is `plan3d.ts`, `quality.ts`, a new `props.ts`, and its test.

**Not in parallel:** G1b after G1a (it reuses G1a's merge and options); P after G1b (both edit `plan3d.ts`) and after L1 (it needs the `lowest` tier and edits `quality.ts`); R after L1 (it needs the `lowest` tier). With two builders: G1a and L1 together, then G1b and R together, then P.

**The stop at the bar (Q2: "30 fps standing still", read on the Surface).** After each PR from 2 on merges, in an itch build, Josh reads M1's protocol on the Surface: s06 before power, camera still, City All, Overlay On, "Show details" on, photographed after 5 seconds. Before PR 3 the reading is on Auto (Fast); from PR 3 on, it is photographed in Fastest and in Auto (Fast), and the bar counts in Fastest (Q4). When s06 holds 30 fps standing still, the PRs not yet started are not started, and the main session asks Josh on a card whether to stop or go on. When the Chromebook works again, the same reading is taken on it; 090 does not wait for it (Q5).

**Not cut, held (the pixel levers).** Cheaper materials in Fastest (`MeshLambertMaterial` clones carrying the window shader's patch) and fewer street lights (0, with ground glow pools in their place) are per pixel, and neither M1 nor the quarter-window answer points at pixels. If a reading after R still shows a large wait with few calls and few triangles, the architect cuts them as their own sections and asks Josh about the street lights then, since the spill on the street is his 081 W2 look.

No GDD rule, grid rule or city-grammar rule changes, so there is no `pipeline-designer` pre-check and no `tickets/rules-coverage.md` row moves. No stage, city number or puzzle file changes. **No new dependency** (G1a's `BatchedMesh` is part of the `three` package, 0.187, already a dependency).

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

### G1a · Building pieces drawn as one batch per shared material, in Fast and Fastest (renderer). PR 2, branch `ticket/090g1a-merge-buildings` (done, #183, rebuilt in place)

**Goal.** In Fast and Fastest, the building pieces inside the merge bounds draw as one `BatchedMesh` per shared material, not one instancer per (key, colourway, sub-mesh, chunk), so the 388 building calls in view on s06 become a few dozen. The Surface on Auto gets faster with nothing changed in the menu and nothing changed on screen: the same pieces, materials, positions and reach, and the windows still light per building, in order, gold for a target. High keeps the instancers.

**Re-cut, 29 Nov 2026 (Josh, on a card: "Re-cut that way (Recommended)").** The first build baked every instance's vertices into one mesh per (chunk, `material.uuid`). The main session measured it on s06, `quality=low`, commit 51ebb6b, through `__restMerge()`: inputs 2312, merged 2312, buckets 2312, meshes 2312, vertices 9,145,874, **413 MB**; building calls in view 393 against main's 388. Two causes:
1. **Nothing combined.** Every building GLB is loaded with its own copy of the same Synty atlas material, and `paintStack`'s cache and `windowLit`'s twins are keyed by that copy, so no two inputs shared a uuid.
2. **Baking copies geometry per instance.** Every placement's vertices were written out in world space, which is what blew the memory past the 150 MB stop.

So the re-cut makes two changes. First, materials that are the same in effect are made one material before grouping. Second, each shape's geometry is stored once per batch and placed by a matrix (`BatchedMesh`), never baked.

**How (the architect's choice).**
- **What stays from the first build** (commits abf295c and 51ebb6b):
  - `mergesStatic(tier)`;
  - `PlanDrawOptions` as `plan3dGroups`'s 9th parameter;
  - `mergeBoundsOf`, with the job frame unioned in (51ebb6b's bounds fix);
  - the `wanted` filter that skips buildings with no piece in a wanted chunk;
  - `keepReason` (transparent, malformed) and the split of a multi-material part by group (`piecesOf`, now cached per (source geometry, group) so a split shape is made once);
  - `BuildingInstance.also` for a split piece's other parts;
  - `collectReach` taking the merged draw into the reach (now through the batches' reach entries, below), and the families count;
  - the dev hook `__restMerge()`, with the fields below.

  **What goes:** `mergeInstances`' vertex baking, the per-vertex `windowLevel` ranges, `BuildingInstance.count` and `writeLevel`'s `addUpdateRange` path. `merge.test.ts` and the merged-range case in `windows.test.ts` are rewritten, not added to. They are new in this PR, so they count once against `main`.
- **(a) One material for materials that are the same in effect.** `materialKey(m: Material): string`, pure, in `merge.ts`, built from what decides the drawn pixel:
  - the material's type;
  - `color`, `emissive` and `emissiveIntensity`; `roughness` and `metalness` where present; `opacity`, `transparent`, `alphaTest`, `side`, `vertexColors`, `flatShading`, `depthWrite`, `depthTest`, `toneMapped` and `fog`;
  - for each texture slot that is set (`map`, `emissiveMap`, `normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `alphaMap`, `lightMap`, `bumpMap`), a texture key: the texture's `name`, its image's width and height, `flipY`, `colorSpace`, `wrapS`, `wrapT`, `channel`, `magFilter`, `minFilter` and its `offset`, `repeat` and `rotation`.

  A colourway's atlas is a texture of its own (`colourwayTexture` gives one per colourway id), so two colourways never share a key. A texture with an empty `name`, a `customProgramCacheKey` or `onBeforeCompile` on the source, or a slot the key does not list, falls back to the material's uuid, so it is never joined with anything. In the merged path of `buildingBoxes`, each source material is first replaced by the first material seen with its key (`canonical: Map<string, Material>`). Then `paintOf` and `lit` run on that one, so the cache gives one colourway clone and one `windowLit` twin per key. No material is created by this step, and none is disposed differently. High's path (no `opts`) does not canonicalise, and draws exactly as on `main`.
- **(b) One `BatchedMesh` per batch** (three 0.187's `BatchedMesh`, in the `three` package already: **no new dependency**):
  - **The batch key:** the canonical material after painting and the twin, plus the part's attribute signature (attribute names, item sizes and whether it is indexed). `BatchedMesh` takes only geometries with the same attributes, so a part that differs goes to its own batch.
  - **The batch spans the merge bounds, not a chunk.** A shape used in five chunks is then stored once, not five times.
  - **Building a batch.** For each batch, `merge.ts` sums the distinct geometries' vertex and index counts and the placements, and makes `new BatchedMesh(instances, vertices, indices, material)` at exactly those sizes. It calls `addGeometry` once per distinct (source geometry, group) and `addInstance(geometryId)` once per placement, then `setMatrixAt(instanceId, world × part.local)`.
  - **Settings:** `sortObjects = false`, since the pieces are opaque and the depth test orders them, and a per-frame sort is CPU the Chromebook lacks. `perObjectFrustumCulled = true`.
  - A batch is not itself a reach chunk, since hiding it would hide every chunk it holds: it carries no `userData.reachChunk`, and `__restFamilies()` counts it as "building pieces" from `BuildingsDraw.batches` (the field that replaces the first build's `merged`). `raycast` is a no-op, as today.
  - **Without `WEBGL_multi_draw`, nothing merges.** Three's fallback issues one `gl.drawElements` per instance from JavaScript, which is more calls than the instancers. So `PlanDrawOptions` gains `multiDraw: boolean`, which the play view reads from `gl.extensions.has("WEBGL_multi_draw")`. With it false, the draw is the instancers, as on `main`. Chrome's ANGLE offers it on D3D11 (the Surface) and on OpenGL ES (the Chromebook).
- **The reach, per chunk, inside a batch.** `ReachChunk.object` is already `{ visible: boolean }`. For each (batch, chunk) the batch has instances in, `merge.ts` gives one reach entry:
  - its sphere is the union of those instances' bounds;
  - its `object` is a small setter that calls `setVisibleAt` on that chunk's instance ids, only when the value changes.

  `BuildingsDraw.reach` lists them, and `collectReach` takes these entries, not the batch itself, so the reach and "Puzzle only" hide and show by chunk as they do today. `quality.ts` is not edited.
- **(c) The window level per instance, in a texture the batch owns.**
  - **Not the batch colour.** `setColorAt` is not used for the level: three's `USE_BATCHING_COLOR` defines `USE_COLOR_ALPHA` and multiplies the whole `vec4` into `diffuseColor`. A level of 0 would zero the alpha, and an `alphaTest` would discard the piece; a negative (gold) or flared level would change the diffuse.
  - **The texture.** Each batch whose material has a twin gets a `DataTexture`: `RedFormat`, `FloatType`, `NearestFilter`, side `ceil(sqrt(instances))`. It is filled with 0 and is the level's only store.
  - **The batched twin.** `windowLit(source, levels?)` (in `windows.ts`) makes the twin as today. Given `levels`, it adds a `uniform highp sampler2D windowLevels`. Under `#ifdef USE_BATCHING`, the vertex shader sets `vWindowLevel = texelFetch(windowLevels, ivec2(id % size, id / size), 0).r` with `id = int(getIndirectIndex(gl_DrawID))`, the index three's own batching matrix uses, so it follows the culled and visible draw list. Otherwise it reads the `windowLevel` attribute, as today. The fragment patch, the gold on a negative level and `abs()`, is unchanged.
  - **One twin per batch.** The uniform is a material's, so each batch gets its own twin clone, bound to its own texture. All of them share one program through `customProgramCacheKey` `"window-lit-batched"`.
  - **Writing a level.** A batched entry in `BuildingsDraw.instances` is `{ mesh: batch, index: instanceId }`, with `also` for the split parts. `setBuildingGlow` and `setDimWindows` write the level into `levels.image.data[instanceId]` and set `levels.needsUpdate`, only when the value changed, as the instancer path does. The upload is the batch's whole level texture, which is small: 4 bytes a texel, under 16 KB for 4,096 instances. Instancers behave exactly as today.
- **No program compiles in play.** The batched variants (lit and not lit) compile on the first frame after a build, as the instancers' variants do today, and all batches share them. That stays inside "no program compiled after the first frame".
- **Dispose.** Each batch's `dispose()` (its geometry and three's own textures), its level texture and its twin clone. The canonical materials, colourway clones and twins are owned as today.
- **The dev hook.** `__restMerge()` returns the following, and the builder prints it once in the reply for s06 and P0 in Fast (P0 has the larger reach):
  - inputs, kept by reason, canonical materials, batches, distinct geometries, instances, vertices and indices stored;
  - **geometry megabytes:** the batches' vertex and index buffers, plus their matrix, indirect and level textures;
  - `multiDraw`;
  - the same megabytes for `main`'s building instancers: the cached roots' attributes they reference, counted once, plus their instance matrices and levels.
- **The memory stop.** The batches' geometry megabytes are at most **twice main's** building figure and under **100 MB**, on both s06 and P0. Over either, the builder stops and reports ("stop 090 G1a"). Batching stores each shape once per material, so the expected figure is near main's own.
- Picking is unaffected: `pick.ts` tests circuit nodes and wires only.

**Acceptance criteria.**
1. [ ] **Same in effect, one material.** **test**: 1 case (in `merge.test.ts`), on fixtures:
   - two `MeshStandardMaterial`s with distinct `Texture` objects of the same name, size and settings, and the same colour and flags, give the same `materialKey`;
   - a different colour, a different `emissive`, `transparent` set, or a texture of another name each give a different key;
   - an unnamed texture keys by uuid.
2. [ ] **The batch.** **test**: 1 case (rewrites `merge.test.ts`'s case), on two box geometries and one opaque material:
   - three placements of the first shape over two chunks, and one of the second, plus a transparent key, give one `BatchedMesh`;
   - it holds 2 geometries, so its vertex count is the two boxes', not the four placements';
   - it holds 4 instances, each `getMatrixAt` at its placement's matrix;
   - the transparent key stays an instancer;
   - the two reach entries, one per chunk, hide and show only their own instances (`getVisibleAt`);
   - `mergesStatic` is false for `"high"` and true for `"low"` and `"lowest"`, and with `multiDraw` false nothing is batched.
3. [ ] **The windows by instance.** **test**: 1 case (rewrites the merged-range case in `windows.test.ts`): on a batched fixture with a level texture, `setBuildingGlow` writes the level into that building's instance ids and its `also` part, writes no other texel, sets `needsUpdate`, and writes a target's level negative. A second call with the same level does not set `needsUpdate` again. `windowLit(source, levels)`'s twin has the `"window-lit-batched"` cache key and the `windowLevels` uniform bound to `levels`.
4. [ ] **Fast looks the same, in fewer calls.** On Josh's PC, s06, `quality=low` with `perf=1`, on `main` and on the branch, from the same three cameras: the opening view, the furthest zoom-out, and a pan to the rig's edge. The builder reports calls, triangles and the families line for each, and `__restMerge()` once:
   - building calls in view fall by at least half at each camera (s06's opening, 388 on `main`, to at most 194);
   - triangles drawn are within 1% of `main`'s, read with `perObjectFrustumCulled` off on every batch (a dev toggle), since per-instance culling may only lower them; with it on, the builder reports the figure, which is never above `main`'s by more than 1%;
   - the geometry megabytes meet the memory stop above;
   - the screenshots match by eye, with the fog's edge where it was, and "Puzzle only" leaves the district and its four streets as on `main`;
   - the Relight lights each building's windows in order, the target burns gold, and the brownout dip flickers them;
   - the dim windows (`setDimWindows`) are as before;
   - no program compiles after the first frame;
   - High (`quality=high`) gives the same calls and triangles as on `main`.

   **browser**.
5. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface in Fastest, with Auto (Fast) noted (Q4). **browser** (Josh; the main session records the row under "090 after G1a").

**Count.** 3 added against `main` (criteria 1 to 3; the first build's two cases are rewritten into 2 and 3, not kept beside them).

**Files.** `src/render3d/merge.ts` (`mergesStatic`, `materialKey`, the batches, the reach entries, `mergeBoundsOf`), `merge.test.ts`, `plan3d.ts` (`PlanDrawOptions` with `multiDraw`, canonicalising and the batched path in `buildingBoxes`, skipping buildings outside the bounds), `windows.ts` (`windowLit`'s `levels`, `setBuildingGlow` and `setDimWindows` by instance), `windows.test.ts`, `cityview.ts` (the bounds, `multiDraw`, passing `opts`, the reach entries, the families count, `__restMerge`, the culling toggle). **Must not:** `quality.ts` and `quality.test.ts`, `title3d.ts`, `models3d.ts` (`paintStack` is called as it is), `tilecity3d.ts`, `circuitdraw.ts`, `lightrig.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### L1a · The Fastest tier in core (lead-architect). PR 3, branch `ticket/090l1-fastest`, committed at the branch's start (done, #182)

Written when the branch is made, not on the cut branch: widening the tier type breaks the `Record<QualityTier, ...>` tables in `src/render3d/quality.ts` and `src/ui/quality.ts`, so it lands in the same PR as L1b and L1c that fill them. The exact change to `src/core/quality.ts`:
- `export type QualityTier = "lowest" | "low" | "high";` (`lowest` is Fastest);
- `QUALITY_TIERS = ["lowest", "low", "high"]`;
- `isQualityTier` accepts `"lowest"`;
- `QUALITY_STORAGE_KEY` and `QUALITY_PARAM` stay. A build before this one reads a stored `"lowest"` as Auto.

The id is `lowest`; the player word is "Fastest" (Q1). G1a's `mergesStatic` is a function of the tier, so `lowest` merges with no edit to `merge.ts`.

### L1b · Fastest chosen and set (renderer). PR 3, after L1a (done, #182)

**Goal.** A Mali, Adreno or PowerVR GPU, or a software renderer, gets Fastest on Auto. `quality=lowest` forces it. Fastest has Fast's per-pixel savings and a shorter reach, and is capped at 30 frames a second. Intel UHD and HD Graphics (the Surface) stay Fast, and everything else stays High.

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
   - Fast and High look as on `main`.

   **browser**.

**Files.** `src/render3d/quality.ts`, `quality.test.ts`, and `title3d.ts` (only if the new field needs it). **Must not:** `cityview.ts`, `merge.ts`, `windows.ts`, `lightrig.ts`, `plan3d.ts` (G1a may be in them), `src/ui/`, `src/main.ts`.


### L1c · The Graphics row names Fastest, and the frame cap (ui). PR 3, after L1b (done, #182)

**Goal.** The Graphics row reads Auto (Fastest), Fastest, Fast and High. In Fastest the frame loop draws at most 30 times a second, so the Chromebook is not asked for 60 frames it cannot make, and heats less.

**How (the architect's choice).**
- `TIER_WORD.lowest` is `"Fastest"` (Q1). `graphicsOptions` lists Auto, then lowest, low and high. `readQuality` accepts `"lowest"` through `isQualityTier`, unchanged.
- `frameDue(now, lastDrawn, maxFps): boolean`, pure: true when `maxFps` is Infinity, or when `now - lastDrawn >= 1000 / maxFps - 2` (2 ms of slack, so a 60 Hz screen draws every second vsync and does not drift to 20 fps).
- `main.ts`'s `frame` returns early, after requesting the next frame, when it is not due. The skipped frame does nothing: no tick, no draw, no ui update.
- `dt` on the drawn frame is `now - last drawn`, still clamped to 0.1 s as today, so play, the clock and the Relight keep real time. The Relight is never skipped or cut short (Decided: it can't be interrupted).
- The fps readout counts drawn frames.

**Acceptance criteria.**
1. [ ] **Fastest's word.** **test**: rewrite `src/ui/quality.test.ts`'s first case (1 rewritten): `"lowest"` reads back as lowest, and `graphicsOptions("lowest")` is `Auto (Fastest), Fastest, Fast, High`.
2. [ ] **The cap.** **test**: 1 added: at 30 fps, a frame 33.3 ms after the last drawn is due (the second vsync at 60 Hz, over 1000 / 30 - 2 = 31.33 ms), 16.7 ms after is not, and with Infinity every frame is due.
3. [ ] **Seen, in the itch build.** On Josh's PC with Fastest chosen, the readout holds at about 30. A Relight on s01 runs its whole course and the win splash comes when it did. Fast still reads its uncapped rate. **browser**.
4. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface, in Fastest, with Auto (Fast) noted (Q4). **browser** (Josh; recorded under "090 after L1").

**Count (PR 3).** 3 rewritten, 1 added.

**Files.** `src/ui/quality.ts`, its test, `src/ui/index.ts` (only if the row's layout needs it), `src/main.ts` (the cap). **Must not:** `src/render3d/`, `src/core/`.

### G1b · Street tiles, dressing and furniture merged per chunk and material, in Fast and Fastest (renderer). PR 4, branch `ticket/090g1b-merge-dressing`, after PR 2 (dropped at the close; not built)

**Goal.** In Fast and Fastest, F2a's chunked instancers for street tiles, dressing, furniture and traffic also draw as one `BatchedMesh` per shared material, within G1a's merge bounds (G1a's re-cut). Fast looks exactly as before. High is unchanged.

**How.** G1a's `materialKey` and batch builder in `merge.ts`, reused (widened if these pieces need it). `plan3dGroups` hands its `opts` on to `tileGroupOf` and `dressGroup` (and the traffic draw). These pieces have no window level, so their batches have no level texture. Transparent materials (the shop glass among them) keep their instancers, as in G1a. `dress:escape-code` and F2b's city-wide parts (the `CITY_WIDE` set) stay as they are. Their batches' per-chunk reach entries are handed to the view as G1a's are, through what `plan3dGroups` returns, so there is no edit to `cityview.ts`; if that needs one, the builder stops and reports, since R may be in it.

**Acceptance criteria.**
1. [ ] **test**: 1 case: a dressing fixture with two keys sharing one opaque material comes out as one batch holding both geometries once, a transparent key stays its own instancer, and with `opts` absent the fixture comes out as today's instancers.
2. [ ] **Seen and counted** as G1a's criterion 4 for these families (Fast on `main` against the branch, the same three cameras): their calls fall by at least half, triangles are the same within 1%, the screenshots match, and the street furniture and the shop glass are where they were. High is the same as on `main`. **browser**.
3. [ ] **The Surface.** After merge, Josh reads the stop's protocol on the Surface (Auto (Fast) before PR 3 is in; after it, Fastest with Auto noted, Q4). **browser** (Josh; recorded under "090 after G1b").

**Count.** 1 added. **Files.** `src/render3d/merge.ts`, `merge.test.ts`, `plan3d.ts` (handing `opts` on), `models3d.ts` (`dressGroup`'s merged path), `tilecity3d.ts` (the tile instancers' merged path), and their tests. **Must not:** `cityview.ts` (R may be in it), `quality.ts`, `windows.ts`, `src/ui/`, `src/main.ts`, `src/core/`.

### P · Small props dropped in Fastest (renderer). PR 5, branch `ticket/090p-props`, after PR 3 and PR 4 (dropped at the close; not built)

**Goal.** In Fastest the smallest dressing and furniture (bins, bollards, small signs, litter and the like) are not built, so there are fewer objects, calls and triangles. Nothing the puzzle uses is ever dropped. Fast and High are unchanged (Fast's look must not change).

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

### R · In Fastest the frame is drawn only when something changed (renderer). PR 6, branch `ticket/090r-on-demand`, after PR 3 (done, #184)

**Goal.** In Fastest, when nothing on screen has changed, the city is not drawn again and the overlay is not repainted. While only animations run (pulses, the idle pulse, sparks, flicker, the cue), they are drawn at **15 a second** (Q3), not at 30. Every frame of the Relight is drawn at the full 30. Fast and High draw every frame as today. M1 puts the cost in `gl.render`, so a frame not drawn saves almost all of it.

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
- R applies in Fastest only. Fast and High still draw every frame, so the Surface on Auto and Josh's PC are unchanged.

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

**Count.** At most 2 added (the builder may split criterion 1's table in two). **Files.** `src/render3d/cityview.ts` and a new pure `src/render3d/drawdue.ts` with its test, `drawdue.test.ts` (the cut named it `ondemand.ts`). **Must not:** `src/main.ts` (it keeps calling `draw` every frame, and the view decides), `quality.ts`, `plan3d.ts`, `merge.ts`, `models3d.ts`, `tilecity3d.ts` (G1b or P may be in them), `src/ui/`, `src/core/`, `windows.ts`, `fx.ts` (read whether particles are alive through its existing `alive()`).

### J · dropped (after M1)

Josh's order card after M1 dropped it: M1 puts the whole script at 2 ms with the city off, and `measureBlockers` at about 1 ms. Nothing of it is built. Its letter is not reused.

## Acceptance criteria (the ticket as a whole)

- [x] On the Surface, s06 holds 30 fps standing still (Q2), read off D2's readout and photographed, in Fastest, with Auto (Fast) noted (Q4). 090 closes on this (Q5). **browser** (the last Surface reading). Met 29 Nov 2026 in Fastest, 30 fps (see "The close"); Auto (Fast) was not re-read.
- [ ] (after 090) On the Chromebook, when it works again, Auto shows "Auto (Fastest)" and its s06 reading is recorded; 090 does not wait for it, and a new ticket is cut if it is under 30 (Q5). **browser**, after 090.
- [ ] The night city, lit windows in the Relight's order, the gold targets, live pulses and a whole Relight are all there in Fast and in Fastest. **browser** (G1a's, G1b's and R's seen criteria).
- [ ] Fast looks as on `main` (G1a's and G1b's screenshots and triangle counts), and High draws as on `main` (each section's "seen"). **browser**.
- [ ] Every PR adds or rewrites at most 15 test cases (planned: PR 1 3, done; PR 2 3; PR 3 4; PR 4 1, dropped; PR 5 1, dropped; PR 6 2). No whole-city test is added: every new case is on a fixture. No existing test is removed except the three rewritten in L1b and L1c.

## Files

By section, above. Across the ticket: `src/render3d/` (renderer), `src/ui/` and `src/main.ts` (ui), `src/core/quality.ts` (lead-architect, L1a), `docs/design/081-F-measurements.md` (main session, the Surface and Chromebook rows).

## Interfaces

- **Written on the cut branch, in `src/core/quality.ts`** (merged in #181): `CityDrawTest`, `CITY_DRAW_TESTS`, `RenderTest`, `RENDER_TEST_OFF`, `RenderStats`, `FrameDetails`.
- **L1a, at PR 3's start** (breaking, so with L1b and L1c): `QualityTier` gains `"lowest"`, as above.
- **G1a, in the renderer's own files** (not core, since only `src/render3d/` uses them): `mergesStatic(tier: QualityTier): boolean` in a new `merge.ts`; `materialKey(m: Material): string` in `merge.ts`; `PlanDrawOptions { tier: QualityTier; mergeBounds: ReachKeep | null; multiDraw: boolean }` as `plan3dGroups`'s 9th optional parameter; `BuildingsDraw` gains `batches: readonly BatchedMesh[]` and `reach: readonly ReachChunk[]` (one entry per batch and chunk); a batched `BuildingsDraw.instances` entry is `{ mesh: BatchedMesh, index: instanceId, also? }`, its level in the batch's own `windowLevels` texture; `windowLit(source, levels?: DataTexture)` (re-cut 29 Nov 2026: the first build's `count` field and `userData.reachChunk` on merged meshes are dropped).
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

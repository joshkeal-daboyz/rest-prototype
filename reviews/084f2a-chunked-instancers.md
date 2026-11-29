ticket: 084f2a-chunked-instancers
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
081 F2 as cut, in both tiers: `tileGroupOf`, `dressGroup` and `circuitGroup` take an optional `chunk_m` and split each key's instancer by the buildings' 60 m grid, each part with its own bounding sphere, while the draw-call caps still count keys. Without `chunk_m` nothing changes. The play view passes it in both tiers. The bar is lower triangles and at most `main`'s calls + 10 % at P0, high tier, before power (browser).

## Does the branch do it?
The diff against `origin/main` (b02a2df) touches 6 files, all named in the ticket: `chunks.test.ts` (new), `circuitdraw.ts`, `cityview.ts`, `models3d.ts`, `plan3d.ts`, `tilecity3d.ts`. Nothing outside `src/render3d/`, and not `quality.ts` or `windows.ts`.

- **How.** A new pure helper, `chunkSplit` in `models3d.ts`, buckets a list by `floor(x / size), floor(z / size)`. It returns the list whole when `size` is undefined. Every caller passes the size in the same unit as the positions:
  - tiles use metres (`x_m`, `z_m`);
  - dressing uses world units, `chunk_m * WORLD_PER_METRE` against the translation `dressMatrix` gives;
  - circuit pieces, wire pieces and roof arms use world units (`chunk_m * S`).

  So the grid is the one `BUILDING_CHUNK_M` cuts in `plan3d.ts:559`. All of these are split: the tile pack pieces, the street trees, the lane patches, the dressing, furniture and traffic, the tech, hold-out and ruin stages, and the circuit's keyed pieces, wire pieces and roof arms. `plan3dGroups` threads `chunk_m` to all of them. `cityview.ts:827` and `:888` pass `BUILDING_CHUNK_M` with no tier condition, so both tiers get it, as F2a asks. `title3d.ts:303`, the plan viewer (`plan3d.ts:1420`) and the tile sheet pass none and are unchanged.
- **The cap counts keys.** In `dressGroup` the new `capCalls` counts each key's sub-meshes once, before the chunk loop (`models3d.ts` around line 777). The tile cap (`tilecity3d.ts:228`) is computed from `plan.counts` before any chunking, so it was already per key. `instancedOf`'s `perKey` now comes from the placement count per key (`listedOf`), not the last instancer's `count`. For a drawn key that is the same number as before, and it is right with several chunks. `dress:escape-code` is not confused with `code:escape` (its short name is `escape`), so the escape bookkeeping does not move.
- **Criterion 1 (split, cap counts keys, 1 case).** `src/render3d/chunks.test.ts` checks one key placed at x = 10, 12 and 130 m with a cap of 1 and `chunk_m` 60. The result is two instancers holding 1 and 2 instances (all 3), with disjoint spheres, and `calls` is 2, so the key is drawn. Without `chunk_m` the same input gives one instancer of 3. The same case checks that `circuitGroup` splits two pieces 120 m apart into two instancers and that `perKey` stays 2. It passes on this branch: `npx vitest run --maxWorkers=2 src/render3d/chunks.test.ts`, 1 test, 13 ms, run after the builder's last type-only fix. It is a real rule test: it would fail if chunks were not split, if instances were lost, or if a chunk were dropped by the cap.
- **Criterion 2 (unchanged without `chunk_m`, 0 added).** No existing test file is touched. Every path with no `chunk_m` reaches `chunkSplit`'s early return, so it builds one instancer per key and sub-mesh, as before. CI is green on the reached set.
- **Criterion 3 (fewer triangles, few more calls; browser).** The builder could not get a drawn frame, so `perf=1` was not reported. The main session's numbers come from the dev hook, on s06, default camera, high tier: 9062 instancers / 11.76 M triangles for the whole city, and 1492 calls / 2.06 M triangles in view. There is no `main` number at the same view, so the "+10 % calls" half is **unverified, not failed**. 1492 calls in view is below 081 F's 1,845 at P0, but that is a different count method (sphere tests with no frame drawn) and may be a different camera, so I don't count it as a pass either. The triangle half points the right way: about 2.1 M in view against the main session's estimate of about 5 M on `main`. Josh, 29 Nov 2026: "That's fine. As long as we can reduce compute, it will likely increase the frame rate." M3b, after F2b, is where the real frame is measured.
- **Count.** 1 `it(` added, 0 rewritten. The ticket allows 1 added and at most 4 rewritten. The new file is well under 2 s, loads no GLB and needs no WebGL.

**The parts left whole, judged against the criteria.** The criteria cover "each key's instancer" for the street tiles, dressing, furniture and circuit. The parts the builder left whole are not keyed pack instancers, and each is one call:
- **Code-drawn roads** (`tile:code-road`): 2 triangles per cell.
- **Pavements and kerb strips** (`tile:code-pavement`, `tile:kerb-strips`): 12 triangles per box.
- **Circuit placeholder boxes**: drawn only for an unloaded model.
- **Line-set wires**: the fallback when the wire piece does not load.
- **Code fire-escape boxes** (`dress:escape-code`): 12 triangles per box, hung under the first fire-escape chunk. Three still walks a culled parent's children, so they keep drawing whole as before.

A 6 x 6 city has thousands of cells, so these come to tens of thousands of triangles against 11.76 M, plus a handful of calls. Leaving them whole does not miss the goal, which is to stop drawing the city's millions of triangles from out-of-view instancers, and it adds no calls. It does matter for F2b: its reach can drop only what is chunked, so in the low tier these few calls stay drawn city-wide. That is F2b's to note, not a blocker here (could improve 3).

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no GDD rule touched, no new dependency, no file outside the ticket's list.
- **Object count.** The play scene now holds about 9,000 instancers. Three still runs a sphere test and a `matrixWorld` update per object per frame, even for culled ones; nothing in `src/render3d/` turns `matrixAutoUpdate` off. On Josh's PC that is small. On a 2-core Pentium it may cost a millisecond or more of CPU per frame (may occur, not measured). M3b will show whether it does.
- The `plan 3d:` log line (`plan3d.ts:1538`) still prints "drawn in N calls (cap X)". N now counts chunks, so it can read above the cap while no key was dropped. This is misleading in the log only.
- The dev hook `__restFamilies` in `cityview.ts` is outside "passing `chunk_m`". It is only in the dev build (`import.meta.env.DEV`), adds a test-free path, and was the only way to measure here without a drawn frame. Slight extra scope; it breaks no rule.

## Must fix
none

## Could improve
1. `src/render3d/chunks.test.ts`: add a second key to the fixture. As written, the cap test would still pass if the cap counted chunks: the one key is admitted before any chunk is counted. A second one-mesh key with the cap at 2 would tell the two readings apart, and it needs no new case.
2. `src/render3d/plan3d.ts:1538`: print the key count against the cap (or "calls, N keys under cap X") so a chunked city's log does not read as over the cap.
3. For F2b: name the code-drawn roads, pavements, kerb strips and `dress:escape-code` as city-wide in the low tier, or chunk them there (`chunkSplit` already fits their cell lists), so the reach covers everything it can.
4. If M3b shows a CPU cost on her machine, set `matrixAutoUpdate = false` (and update the matrix once) on the static chunk instancers. They never move after the build.
5. Remove `__restFamilies` once F3's frame readout or `perf=1` can be read in the pane. Or keep it and say in the ticket that it stays.

ticket: 090g1a-merge-buildings
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
In Fast and Fastest, with WEBGL_multi_draw, the building pieces inside the merge bounds are drawn as one `BatchedMesh` per shared material and attribute signature. Materials that draw the same are made one material first (`materialKey`), each shape is stored once per batch and placed by a matrix, the reach hides and shows instances, and each instance's window level comes from a level texture the batch owns. Fast must look the same and draw the same pieces with the same reach. High is unchanged.

## Does the branch do it?
This is round 2, judged on 087b905. Round 1 was on da0856f and is in this file's history (commit 4d0203f). Round 1 had one must-fix: the reach was one entry per (batch, chunk), with a widened sphere, and let about 15% more triangles through with culling off. Since then `origin/main` with 090 R (4faeec7) has been merged in (b495d99). The merge base is now `origin/main`'s tip.

- **Round 1 must-fix 1 (the reach at main's grain).** Fixed. In `src/render3d/merge.ts` `buildBatches`, the per-(batch, chunk) `byChunk` entries are gone. The reach is now built after the batches:
  - There is one entry per input that is not kept. That is main's instancer grain: (key, colourway, sub-mesh, chunk).
  - Its sphere is built as `InstancedMesh.computeBoundingSphere` builds it: `makeEmpty`, then `union` of the input geometry's bounding sphere under each matrix, in order.
  - The setter loops over `at[i].flat()`, which is every placement's every part. The `also` parts of a split input are included, and each part carries its own `mesh`, so parts that landed in different batches are each hidden in their own batch. It returns early on no change.
  - The criterion-2 case in `merge.test.ts` was rewritten in place, with no new case. It now checks 3 entries, that hiding the first input hides both of its instances and leaves the others visible, that showing it brings them back, and the union radius.
  - The main session's browser reading on s06 Fast agrees: 2312 reach entries, the same as the merged inputs, and with culling off 1,358,121 building triangles, exactly main's. Criterion 4's "within 1%" is now met.
- **Criterion 1 (same in effect, one material).** Met, as in round 1. Round 1's could-improve 2 is also done: `materialKey` now returns `u:<uuid>` when any own property of the material outside `TEXTURE_SLOTS` holds a texture, as the ticket specifies. Null slots are skipped by the `isTexture` check, so a plain material still keys normally.
- **Criterion 2 (the batch).** Met. The case is rewritten as above, and the rest of it is unchanged.
- **Criterion 3 (the windows by instance).** Met. `windows.ts` and `windows.test.ts` are unchanged since round 1.
- **Criterion 4 (Fast looks the same, in fewer calls).** Met on the main session's readings:
  - Building calls: 8.
  - With culling off, triangles equal main's (above).
  - With culling on, building triangles in view are 816,719, under main's.
  - The in-view sum is 685 calls / 1,426,798 against main's 1059 / 1,482,413.
  - Memory: 10.8 MB and `memoryRuleOk` true, under Josh's "Accept 10.8 MB (Recommended)". `cityview.ts` now tests only the 100 MB ceiling, in both the `console.warn` in `build` and `memoryRuleOk` (round 1's could-improve 1).
  - "Puzzle only" uses the same per-input spheres as main's instancers, so round 1's possible fringe there is gone with the same change.
- **Criterion 5.** After merge, Josh's.
- **Nothing regressed.**
  - *`setVisibleAt` for split parts:* covered by the `flat()` over parts, as above. The only other reader is the culled-triangle count in `cityview.ts` (`getVisibleAt`). Nothing else calls `setVisibleAt`, so the reach is the only writer.
  - *Disposal:* untouched since round 1 (`plan3d.ts` `dispose` frees each batch mesh, its level texture and `batchTwins`). The new reach entries hold only closures over ids.
  - *High:* `buildBatches` runs only when `bounds` is set, which is never on High. The fix touches nothing else on that path.
  - *The R code in `cityview.ts`:* untouched. Against `origin/main`, the branch's `cityview.ts` diff removes only 3 lines: one import line, the `createCityRig` import and the `plan3dGroups` call it extends. No `drawDue` line or other R line is in the diff.
- **Scope.** The fix commit touches only `merge.ts`, `merge.test.ts` and `cityview.ts`, all in the ticket's files. There is no new dependency.
- **Tests.** The 3 files the branch changed (merge, windows, plan3d) give 99 passed, run in the foreground with 2 workers. The pull request's case count is unchanged by the fix (rewritten in place).

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no GDD Decided rule touched, and no new dependency.
- There are 2312 reach entries, up from a few hundred. `reachVisible` runs on camera moves only, and each setter loops only on a change. That is a small cost and matches main's count of objects tested.

## Must fix
none

## Could improve
1. `src/render3d/plan3d.ts:518`: the doc comment on `reach` still says "one reach entry per (batch, chunk)". It should say one per input, at main's instancer grain.
2. (Carried from round 1.) Optionally key `normalScale`, `envMapIntensity`, `aoMapIntensity`, `bumpScale`, `blending` and `wireframe` in `materialKey`. The risk is low for Synty GLTF materials.
3. (Carried from round 1.) `windows.test.ts` fakes the batch as a `Mesh` with `isBatchedMesh: true`. A real `BatchedMesh` would not drift if three's flag moves.

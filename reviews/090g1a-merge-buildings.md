ticket: 090g1a-merge-buildings
assessment: partly
must-fix: 1

## What the ticket asked for, as I understood it
In Fast and Fastest, with WEBGL_multi_draw, the building pieces inside the merge bounds are drawn as one `BatchedMesh` per shared material and attribute signature. Materials that draw the same are made one material first (`materialKey`), each shape is stored once per batch and placed by a matrix, the reach hides and shows each chunk's instances, and each instance's window level comes from a level texture the batch owns. Fast must look the same and draw the same pieces with the same reach. High is unchanged.

## Does the branch do it?
I judged the branch as it stands on da0856f, against `origin/main` (436206d). The local `main` is behind and would show unrelated diffs.

- **Criterion 1 (same in effect, one material).** Met. `materialKey` in `src/render3d/merge.ts` keys on the type, `color`, `emissive`, the listed scalars and, for each listed slot, the texture's name, size, `flipY`, `colorSpace`, wraps, `channel`, filters, offset, repeat and rotation. An unnamed texture, or an own `onBeforeCompile` or `customProgramCacheKey`, falls back to `u:<uuid>`. Checking with `hasOwnProperty` is right, because both are prototype methods in three 0.187 (`Material.js:533`, `:544`). In `plan3d.ts`, `canon()` runs on the source material before `paintOf`, and only when `bounds` is set. `paintStack`'s colourway choice depends on `map.name`, which is in the key, so canonicalising cannot repaint a piece in another colourway. A colourway's atlas is a separate painted clone, so colourways never share a batch (the batch id is the painted material's uuid). The test is the first case in `merge.test.ts`, and it covers every bullet of the criterion.
- **Criterion 2 (the batch).** Met. The second case in `merge.test.ts` covers it: one batch holding the vertices of 2 geometries, 4 instances at their matrices, the transparent input in `kept`, two reach entries where hiding the far one hides only its own instance, and `mergesStatic` / `batchesStatic`. Without multi-draw nothing is batched: `batchesStatic` gates `bounds` in `buildingBoxes`.
- **Criterion 3 (the windows by instance).** Met. The new case in `windows.test.ts` checks the writes to the instance id and the `also` part, that no other texel changes, one version bump per change and none on a repeat, the negative target, the `"window-lit-batched"` key, and that the uniform is bound to `levels`.
  - The shader path is right. `getIndirectIndex(gl_DrawID)` in three 0.187's `batching_pars_vertex` reads `batchingIdTexture`, the map from draw slot to instance id that three's own `getBatchingMatrix` uses. It is declared after `#include <common>` and used inside `main()` at `begin_vertex`, so the patch compiles in order.
  - Under multi-draw it follows the culled and visible draw list. Without multi-draw, three's `#define gl_DrawID _gl_DrawID` would make it still correct, but the branch never batches there anyway.
  - Each twin gets its own `uniforms` even though they share one program. `onBeforeCompile` runs per material before `acquireProgram`, and `materialProperties.uniforms` is per material.
- **Criterion 4 (Fast looks the same, in fewer calls).** Partly met, from the main session's readings:
  - Building calls in view: 388 to 8. Met.
  - Memory: met on Josh's ruling ("Accept 10.8 MB (Recommended)").
  - Opening screenshot: matched. Console: no new errors.
  - With per-object culling on, triangles are 836,019 against main's 878,698. Met.
  - **With culling off, building triangles are 1,569,008 against main's 1,358,121, or +15%. That fails "within 1% of main's".** This is not a counting artefact, and it is not union spheres for frustum culling either:
    - The two counts measure the same thing. Main's walk returns at `!o.visible`, so it counts reach-visible instancers whole. The batch branch counts instances with `getVisibleAt` true, with no frustum test when `all` is set or culling is off. Both are "everything the reach lets through, ignoring the frustum".
    - The difference is in what the reach lets through. On main there is one reach entry per instancer, (key, colourway, sub-mesh, chunk), with that instancer's own `Sphere.union` of its instances. On the branch there is one entry per (batch, chunk), with the circumsphere of the AABB of every same-material instance in the chunk (`buildBatches`, the `byChunk` loop).
    - That sphere contains every instancer sphere it replaces and is usually larger. `reachVisible` therefore turns an entry on whenever any piece of that material in the chunk would be on, and also in some cases where none would. The same holds for the `keep` test, which also widens by `c.r`.
    - So the branch really draws extra pieces at the reach's fringe: vertex work, and fragments where they are in the frustum. With culling on, the total is still below main because per-instance frustum culling wins back more than the fringe adds.
    - I inferred the cause from the code and did not measure it chunk by chunk.
  - Still to read in the browser: the furthest zoom-out and the pan, the Relight, the dim windows, no program compiling after the first frame, and High's calls and triangles. Reading the code, High's path is the same as on main:
    - `bounds` is null, so `canon` is the identity and `baked` is null.
    - The jobs loop builds the same instancers in the same order.
    - Deferring `instanced` into `pending` does not change the order of `batchIn`.
  - "Puzzle only" (reach 0, keep box only) uses the same widened `r`, so it may show building pieces in chunks next to the frame that main hides. This may occur; not checked.
- **Criterion 5.** After merge, Josh's.
- **Disposal.** Fine. `BatchedMesh.dispose()` in 0.187 frees its geometry and its matrices, indirect and colour textures. The level textures and `batchTwins` are disposed. The split `groupGeometry` copies are CPU-only and are copied into the batch by `addGeometry`.
- **Scope.** The branch touches only `merge.ts`, `merge.test.ts`, `plan3d.ts`, `plan3d.test.ts` (one cast), `windows.ts`, `windows.test.ts`, `cityview.ts` and the ticket. Nothing from the must-not list is touched (`quality.ts`, `models3d.ts`, `src/ui/`, `src/core/`). There is no new dependency, since `BatchedMesh` is in `three`.
- **Tests.** I ran the 3 files the branch changed (merge, windows, plan3d): 99 passed.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no GDD Decided rule touched, and no new dependency.
- The reach is coarser than main's, as above. In Fast this changes which pieces are drawn at the fringe, against the section's "the same pieces, materials, positions and reach".
- `materialKey` does not do the ticket's "a slot the key does not list falls back to the material's uuid". A material carrying `envMap`, `displacementMap`, `specularMap`, `clearcoatMap` and so on would be joined with one that lacks it. Unlisted scalars are not keyed either (`normalScale`, `envMapIntensity`, `aoMapIntensity`, `bumpScale`, `blending`, `wireframe`). This is low risk for Synty GLTF materials, and the opening screenshot matched with 8 canonical materials, but it is a guard the ticket asked for.
- The memory warning in `cityview.ts` (`build`) and `memoryRuleOk` in `__restMerge()` still test "at most twice main". At 10.8 against 1.71 MB, every Fast load now logs "090 G1a: stop ..." even though Josh dropped that rule.

## Must fix
1. **Make the batched reach decide exactly as main's instancers do** (`src/render3d/merge.ts`, `buildBatches`). Give one reach entry per input, which is main's instancer grain (key, colourway, sub-mesh, chunk), instead of one per (batch, chunk).
   - Its sphere should be built as `InstancedMesh.computeBoundingSphere` builds it: `makeEmpty`, then `union` of the source geometry's bounding sphere under each placement's matrix, in placement order.
   - Its setter should call `setVisibleAt` on every instance id of that input, including the `also` parts of a split input.
   - Expected effect: with culling off, `__restFamilies()` building triangles fall from 1,569,008 to main's 1,358,121, within 1% (criterion 4, second bullet), and "Puzzle only" hides exactly what main hides.
   - The criterion-2 case then sees 3 entries on its fixture (3 opaque inputs), not 2. Rewrite that check in place, with no new case: each entry hides only its own input's instances.
   - The entries grow from a few hundred to about 2,312, but `reachVisible` runs only when the camera moves, and a setter loops only on a change.
   - This departs from the section's "How" wording, "(batch, chunk)", which is what produces the gap. If the main session prefers to keep the coarser reach, Josh has to accept the +15% fringe on a card, as he did for memory. As built, the criterion is not met.

## Could improve
1. In `cityview.ts`, drop the "twice main" condition from the `console.warn` in `build` and from `memoryRuleOk` in `__restMerge()`, keeping only the 100 MB ceiling, per Josh's "Accept 10.8 MB (Recommended)". Otherwise every Fast load warns.
2. In `materialKey`, key by uuid when any texture slot outside `TEXTURE_SLOTS` is set (scan the material's own `Texture`-valued properties), as the ticket specifies. Optionally add `normalScale`, `envMapIntensity`, `aoMapIntensity`, `bumpScale`, `blending` and `wireframe` to the keyed scalars. This needs no new test case. A bullet could be folded into criterion 1's existing case.
3. `windows.test.ts` fakes the batch as a `Mesh` with `isBatchedMesh: true`. A real `new BatchedMesh(...)` with `userData.windowLevels` would cost little and would not drift if three's flag ever moves.

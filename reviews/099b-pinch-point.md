ticket: 099-touch-pan-zoom (section B)
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section B only: `CityRig.zoomStep(dir, x?, y?)` keeps the ground point under a given canvas point still through a zoom level (unless the pan clamp stops it), zooms about the centre as before when no point is given, and does nothing at a zoom limit; `cityview.ts` passes the point through, so section A's pinch zooms about the fingers while the wheel (which passes no point since A) still zooms about the middle.

## Does the branch do it?
Diff read against `origin/main` (69fc7f9, which has section A). The local `main` ref is behind and shows A's files too; they are not part of this branch's change. Three files change: `src/render3d/tilecity3d.ts`, `src/render3d/cityview.ts`, `src/render3d/cityrig.test.ts`.

- **Criterion 10, the point stays still.** `tilecity3d.ts` `zoomStep`: with no point it clamps the distance and `apply()`s, as before. With a point, it returns early if the clamped distance equals the current one, so a zoom at a limit changes nothing. Otherwise it finds the ground point (y = 0) under the canvas point with `groundUnder` (unprojects the point through the camera after `apply()` has updated its matrices, then intersects the ray with the ground plane), changes the distance, finds the ground point again, moves the target by the difference, `clampT()`s and `apply()`s again. This is the method the ticket suggested. The canvas point goes to NDC over the whole canvas, which matches the projection `apply()` builds with `setViewOffset`, so insets are handled. A ray that misses the ground (looking above the horizon) falls back to a centre zoom rather than producing NaN. `cityview.ts` line 1910 now passes `(d, x, y)`. `plan3d.ts` and the tile sheet still call `rig.zoomStep(dir)`, which the ticket allows.
  Test: `cityrig.test.ts` "zoomStep about a canvas point keeps the ground under it; with no point the target stays (099 B)". It builds the rig alone (no city), zooms in about (1100, 150), well off the centre, and checks the scale grew and the ground point under that pixel moved less than 1 px (world distance times scale). It then checks a zoom with no point leaves the camera's x, which is the target's x, unchanged. The test works out the ground point through its own unproject on the camera, not through the rig's helper. A rig that ignored the point would move the ground point by many pixels at that offset and fail. I ran it: 6 of 6 in the file pass, 133 ms for the file's tests.
- **Criterion 11, Josh sees it.** Needs a browser, so it is Josh's to try. The code path it relies on: A's pinch passes the midpoint, and A's wheel passes none.
- **Count.** 1 case added, as the ticket's count says. No case rewritten.

## Rule conflicts and risks
- None found. Only the three files section B lists are touched. `src/grid/` and `src/night/` are untouched, nothing is added to `src/core/`, and there is no new dependency or GDD rule change.
- Behaviour on `main` once merged: the desktop wheel and ctrl + wheel call `zoomStep(dir)` with no point (section A, criterion 8), so they take the unchanged centre path. Only touch pinches use the new path.
- The pan clamp is a box on the target that does not depend on the distance. Near the edge of the city, a zoom about a point can be clamped, so the point drifts. The ticket allows this ("unless the pan clamp stops it").

## Must fix
none

## Could improve
1. `cityrig.test.ts`: the "no point leaves the target" half checks only `camera.position.x`. `camera.position.z` also moves with the distance, so z can't be compared the same way. Comparing `rig.getPan()` before and after (it depends only on the target and the scale, so compare `x / scale` and `y / scale`) would also catch a z drift. The case count stays the same.
2. The ticket's branch line names `ticket/099b-zoom-about-point`, but the branch is `ticket/099b-pinch-point`. The architect may want to correct the ticket when it is marked done. This is not the builder's change.

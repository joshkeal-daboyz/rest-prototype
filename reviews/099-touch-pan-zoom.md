ticket: 099-touch-pan-zoom
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section A only (section B is a later PR): in `attachPan` (`src/play/pan.ts`), a one-finger touch drag past a 10 px slop pans the city, two fingers pinch through the view's own zoom levels about their midpoint and slide it together, a tap still clicks but a drag or pinch never does, the canvas takes the gestures (`touch-action: none`), and the desktop wheel and ctrl + wheel stop passing a point so they keep zooming about the centre once section B lands.

## Does the branch do it?
Reviewed `git diff main...ticket/099-touch-pan-zoom` (commits 560a11a, the ticket cut, and f41acae, section A). `src/play/pan.test.ts` run alone: 24 passed, 1.05 s.

1. **Canvas takes the gestures.** `pan.ts` saves `canvas.style.touchAction`, sets `"none"`, and detach restores it, removes the new capture-phase `click` listener from `doc` (with the matching `true`), and clears the touch state. Test: the detach case is rewritten to assert `"none"` while attached and `"auto"` after detach, with `doc.handlers.size` 0. Met.
2. **Tap is a click; drag pans.** `TOUCH_SLOP = 10` exported from `pan.ts` and `index.ts`. `touchMove` in `"pending"` returns until `hypot(dx, dy) >= TOUCH_SLOP`, then sets `setPan(dragStart.pan + d)` from the down point on every move. Test "a short touch is a tap that reaches click ...": 6 px tap pans nothing and the click reaches the listener; 9 px pans nothing; (30, -10) gives `setPan(40, 10)` from the start pan. Met.
3. **A drag or pinch never clicks.** `moved` is set when the slop is passed or a pinch starts; on the last finger's end `swallowClick` is set; `onClickCapture` (on `doc`, capture phase) stops and prevents a click whose target is the canvas, once; `onDown` clears the flag for any pointer type. Test "a click after a touch drag is swallowed once ...": swallowed, the next tap reaches the listener, and a mouse press after a drag clears the flag. Met.
4. **Two fingers pinch.** `startPinch` keeps the reference distance; `touchMove` in `"pinch"` steps `zoomStep(±1, mx, my)` while the distance passes `ref * ZOOM_STEP` / `ref / ZOOM_STEP`, each loop capped at `WHEEL_MAX_STEPS`, with the midpoint made canvas-relative by `getBoundingClientRect`. `ZOOM_STEP` is the value import the ticket names from `src/render3d/maprender.ts` (that file's imports are type-only from `core` and `grid`, no three.js). No zoom limits kept here. Test "two fingers pinch ...": 100 to 120 px gives `[[1, 160, 100]]`; to 75 px gives two `-1` at (137.5, 100), as the ticket's 118.9 / 100 / 84.1 / 70.7 arithmetic says. Met.
5. **Fingers together slide.** Midpoint delta since the last move added to `getPan()` after the zoom steps, same move. Test: both fingers 20 px right with the distance back at 75: no zoom, pan x moved 20. Met.
6. **Fingers landing and lifting.** A second finger in `"pending"` or `"drag"` goes to `startPinch` (no `setPan` call, so no jump); a third is refused by `touches.size >= 2`; one pinch finger ending calls `startDrag(remaining, true)` re-based at its current point and the current pan; `pointerup`, `pointercancel` and `lostpointercapture` all reach `touchEnd` for touch. Test "a second finger mid-drag, then lifting the first ...": `setPan` count stays 1 through the landing, the ignored third finger and the lift; moving the second 15 px gives `setPan(55, 20)`; the click is swallowed. Met.
7. **Desktop unchanged.** Every touch branch returns early on `pointerType === "touch"`; mouse and pen take the old paths. The mouse `button 0` drag pans nothing (in criterion 2's case). All the unchanged existing cases pass. Met.
8. **Wheel about the centre.** `onWheel` now calls `view.zoomStep(dir)` with no point. The two named cases are rewritten, "pointer coordinates are relative to the canvas" is removed. Two other existing cases ("deltaMode 1 ..." and "small touchpad wheel deltas ...") also had their `toHaveBeenLastCalledWith(…, 300, 200)` assertions changed to no point; that follows from criterion 8 and is not scope creep, but the ticket did not list them (see Could improve 3). Met.
9. **Josh tries it.** Browser, not checked here.

**Test count against main:** 4 added (criteria 2 + 7, 3, 4 + 5, 6), 5 rewritten (detach, the wheel case, the ctrl + wheel case, and the two follow-on wheel cases), 1 removed: 9, under 15. All on fakes, no city, no DOM. The file runs in about 0.3 s of test time.

**Files:** `src/play/pan.ts`, `src/play/pan.test.ts`, `src/play/index.ts`, plus the ticket file from the cut. Nothing in the must-not list is touched.

## Rule conflicts and risks
- None found against the hard rules: `src/grid/` and `src/night/` are untouched, no new dependency, no GDD Decided rule touched, panning stays view-only (no grid call, log or bus event).
- `src/play/` takes a value import from `src/render3d/maprender.ts`. The ticket allows it, and `src/play/` is not one of the pure folders.
- Until section B lands, a pinch zooms about the middle of the view whatever the midpoint passed. The ticket says this is intended ("A alone is complete and playable").
- A third finger that is still down when both pinch fingers lift is never picked up: its later moves do nothing until it lifts and lands again. This matches the ticket's "ignored until the pinch fingers lift" closely enough, and it is a rare case on a phone.

## Must fix
none

## Could improve
1. `pan.test.ts`: the fake keeps every listener's options, but no case asserts `s.doc.options.get("click")` is `true`. The swallow only works in a browser because the listener runs in the capture phase, before the canvas's own click listeners. One `expect` in the rewritten detach case would catch a dropped `true`, without adding a case.
2. `pan.ts` `touchMove` calls `getBoundingClientRect()` on every pinch move, even when no zoom step fires. It could be read only when a step is about to fire. This is a small cost and not a correctness issue.
3. For the record in the ticket: criterion 7's "without edits, except ..." list missed the two follow-on wheel cases. Their edits are necessary and correct.

ticket: 084-b-markers-pulse
assessment: partly
must-fix: 1

## What the ticket asked for, as I understood it
Section B of `tickets/084-first-play.md`: a pulsing star-and-name marker over each goal building, with an edge arrow when the building is outside the free area or behind the camera. An idle ring on throwable breakers and switches. A `focus` ring. `symbols()` and `goalArrowAt` (with the hit guard) for C and D. Four test cases on typed fixtures, and the frame-cost numbers.

## Does the branch do it?
The diff against `origin/main` touches only `src/render3d/overlay.ts`, `overlay.test.ts`, `cityview.ts` and `maprender.ts`, all on B's list. The four new cases in `overlay.test.ts` pass locally (23 of 23 in the file; the one slow case, `loadCityView ...` at about 2.9 s, is older than this branch).

1. **`goalMarkers`: met.** It is pure, in `overlay.ts`. Names come from `goalNames`, which is A1's `buildingNames` on `target`, `priority` and the file lamps with `converted.hidden` left out. The point is `GOAL_MARKER_UP_PX` above the roof spot that `goalSpots` gives (footprint centre at `buildingHeights` height). On screen means the point lies inside `free`, which `cityview.ts:1670-1673` builds as the canvas less `insets`. Off screen, the point is clamped `GOAL_ARROW_INSET_PX` inside the edge, along the line from the centre, flipped when `project` returns false. `pulse` is `breath(...)` while the goal is dark and 1 when lit (`state.lit` and no brownout) or during the Relight. Tests:
   - "floats above the roof, pulses while dark, is steady once lit, and pulses again in a brownout" covers (a).
   - "an off-screen goal is an arrow clamped inside the free area's edge, flipped when behind the camera" covers (b).
   - Both use a fake `project`. The second matches `cameraProject`'s new contract: a point behind the camera still fills `out` and returns false. I checked every caller of a `Project` (`overlay.ts:180`, `:250`, `cityview.ts:1719`): each `continue`s on false, so filling `out` changes nothing for them.
2. **Drawn: met in code; how it looks is Josh's to judge.** `drawGoalMarker` draws the star and a pill whose scale and alpha follow `pulse`. `drawGoalArrow` draws the chevron with the name pill on its inward side. The `GOAL_*`, `IDLE_RING_*` and `FOCUS_*` constants are exported. On "kept inside the free area and off the HUD blockers", see the arrows under *Rule conflicts and risks*: in effect it holds.
3. **Idle pulse: met.** `idle` is set when the node is a breaker without a timer, or a switch that is not a relay or is a live relay (`look.live` = `state.powered`), and it is not hovered and not in the Relight. `paintOverlay` draws it as the soft `IDLE_RING_*` ring. `MapOverlay.focus` gets a steady `drawFocusRing` on an icon, a break (fault or line id) or a marker. Test "idles on a plain breaker and a live relay only, never on the hovered icon or in the Relight" uses the criterion's fixture (breaker, hovered breaker, timed breaker, dead relay, live relay, lamps).
4. **`MapSymbols`: met.** `symbols()` and `goalArrowAt` are in `maprender.ts`, separate from `MapRenderer`. `overlaySymbols` reports in paint order (breaks, icons, labels, markers), and the kinds follow `SymbolKind`'s doc. `faulted` comes from `readableFaultAt`, so faults that can't be read are never reported. `hitTest` and `placeAt` return null on an arrow (`cityview.ts:1693`, `:1701`). Test "reports each drawn symbol by kind, the readable break with its number, and nothing for the unreadable cut" asserts the exact list, with `break:fc1` and `load-delta:fc1` and nothing for `fc2`.
5. **Cost: not met.** The builder says it was not measured. The criterion asks for both frame times (`perf=1`, `s25-the-whole-chain`, this branch and `main`, on Josh's PC) and a difference within 1 ms. The added per-frame work looks small (one projection per goal and one small array per frame; `goalSpots` runs once), but the criterion asks for numbers, not a reading of the code.
6. **How it looks: browser, Josh's.** The main session saw the markers on s23's four goals and the idle rings at 1440x900. s06, panning a goal off screen to see its arrow, and the Relight have not been reported yet.

**The two browser observations, against the wording.**
- **Building 3 and 4 pills overlapping at 800x600.** No criterion says what happens when markers meet each other. Criterion 1 fixes each marker's point from its own roof. So this is not a must-fix under the ticket's wording. It is a could-improve, or a question for Josh.
- **The goal-list panel covering markers.** Criterion 1 defines the free area as "the canvas less the HUD insets". The goal list is inside `.hud`, and `hudTopInset()` (`src/main.ts:59`) is the lowest `.hud` bottom plus 8 px. So a marker whose *point* is under the list already becomes an arrow. But the on-screen test checks only the star's centre point (`overlay.ts` `goalMarkers`: `py >= free.top`). The star (radius up to about 11.5 px) and the name pill above it (`PILL_H` 20 + 4 px gap) reach about 35 px above that point. So a marker just below the top edge can still have its pill drawn under the HUD. That fits what was seen. This is inferred from the code and may occur; I did not check it in the browser. The branch follows the criterion's wording (the point is what gets clipped), so this is not a must-fix. It is the first could-improve below, and it matters, because a hidden name is the exact problem Alice had.

## Rule conflicts and risks
- No hard-rule break. `src/grid/` and `src/night/` are untouched. There is no new dependency, no files outside B's list, and no Decided rule changed. B draws nothing during the Relight that the Relight rule forbids: idle rings are off and markers are steady during it. "Faults hide faults" holds through `look.faulted` / `readableFaults` and `overlayBreaks`.
- **Arrows and the HUD blockers.** The builder says arrows do not dodge individual blocker rects. Of `BLOCKER_SELECTORS`:
  - `.hud` lies wholly inside the top inset, by how `hudTopInset` is built.
  - `.inventory` and `.sound-dock` lie wholly inside the bottom inset (`bottomInset` is the higher of their tops plus 8 px).
  - The arrow's point is 30 px inside the free area, and its pill is on the inward side.
  - So "kept inside the free area" already means "off the HUD blockers", except the open `.sound-popover`, which `bottomInset` does not count. An arrow near the bottom right may sit under an open popover. That may occur; I did not check it. It is transient, so it is a could-improve, not a must-fix.
- `cameraProject` now fills `out` behind the camera. Every current caller skips on false, so this is safe today. A new caller that reads `out` without checking the return value would draw mirrored points. The comment says so.
- For a point behind the camera, `goalMarkers` flips around the free area's centre, but the projection mirrors through the canvas centre. With unequal top and bottom insets the arrow's angle is slightly off. It is a small error on a rare case.
- `goalSpots` falls back to a 6 m roof when `buildingHeights` has no entry. That is harmless, but the fallback is silent.

## Must fix
1. **Criterion 5, the frame cost.** Give the median frame time with `perf=1` on `s25-the-whole-chain` for this branch and for `main`, on Josh's PC with the pane shown, and confirm the difference is within 1 ms. This needs no code change, only the numbers in the builder's report or the PR. If the difference is over 1 ms, the branch goes back to the builder.

## Could improve
1. **Clip the whole marker, not its point** (the 800x600 cover). In `goalMarkers`, treat a marker as on screen only if its drawn box fits in `free`: the pill's top (`py - GOAL_STAR_R_PX * 1.15 - PILL_H - 4`) at or below `free.top`, and half the pill's width inside left and right. Then a marker half under the HUD becomes an edge arrow instead. `PILL_H` would need to move to `overlay.ts` as an exported constant. Either way it is worth putting to Josh with the 800x600 screenshot.
2. **Overlapping pills** (Building 3 and 4 at 800x600). A cheap pass after `goalMarkers` would do: if two on-screen markers' pills overlap, stack the later one upward by `PILL_H + 4`. Or leave it for Josh to call after he has played it.
3. **Arrows off the open sound popover.** Clamp the arrow (or skip to the next edge) when its hit circle meets a rect from `setBlockers`, which honours criterion 2's "off the HUD blockers" literally.
4. Flip behind-camera points around the canvas centre (`size / 2`), not the free area's centre.

## Round 2

must-fix: 1

Checked commit 556ffb6 against Josh's cards of 28 Nov 2026. The header's three lines are round 2's.

**Frame cost (round 1 must-fix 1).** Josh chose "Measure when I'm back (Recommended)". It is open and Josh owns it, so it does not count this round. Criterion 5 stays unmeasured until he takes the s25 `perf=1` numbers.

**"Never under the HUD (Recommended)": built correctly.** In `goalMarkers` (`src/render3d/overlay.ts`), a marker is on screen only when it is in front of the camera and its whole box fits in `free`:
- horizontally, half of `max(star, name.length * GOAL_CHAR_PX + GOAL_PILL_PAD_PX)`;
- the pill's top at `py - GOAL_STAR_MAX_R_PX - GOAL_PILL_GAP_PX - GOAL_PILL_H_PX`;
- the star's bottom at `py + GOAL_STAR_MAX_R_PX`.

This matches what `drawGoalMarker` draws. The pill's centre is at `m.y - r - PILL_H/2 - 4`, so its top is at `m.y - r - 24`, with `r` at most `GOAL_STAR_R_PX * 1.15`. `PILL_H` in `cityview.ts` now comes from `GOAL_PILL_H_PX`, so the two cannot drift apart. The width is an estimate: 7 px per character against `FONT` = 12px system-ui. That is a little wide, which is the safe direction. Anything wider than that falls back to an arrow.

**Could-improve 4 (flip around the canvas centre): done.** Behind the camera, `dx = ctx.width/2 - s.x` and `dy = ctx.height/2 - s.y` mirror the raw projected point through the canvas centre. The behind-camera assertion still passes, with `ctxOf` width 2000 and height 600.

**Case count: still 4 added.** `git diff origin/main...HEAD` on `*.test.ts` adds four `it(` lines and removes none. The new assertions are inside the existing case "floats above the roof...". `src/render3d/overlay.test.ts` passes, 23 of 23. The only slow case is the old `loadCityView` one, about 3.1 s, which predates the branch.

**The rewritten test does not test the new rule.** In the fixture, the roof projects to y = 200, so the marker point is `py = 200 - GOAL_MARKER_UP_PX = 170`. The pill's top is at 170 - 11.5 - 4 - 20 = 134.5.
- With `top: 190`, the point 170 is itself above `free.top`, so the old point-only test (`py >= free.top`) also gives `onScreen: false`.
- With `top: 100`, both rules give true.

So the assertion passes with or without the new rule. Reverting the rule to the point check would leave the suite green. The test comment ("a point inside the free area whose name pill would reach under the HUD's top inset") does not describe the fixture: at 190 the point is not inside. I worked this out from the constants (`GOAL_MARKER_UP_PX = 30`, `GOAL_STAR_R_PX = 10`) and the fake `above` projection. I did not revert the code to watch it pass.

### Must fix
1. **`src/render3d/overlay.test.ts`, the "Never under the HUD" assertion.** Use a `top` between 134.5 and 170 (for example `{ ...free, top: 150 }`), where the point is inside `free` but the pill is not. Then the case fails if `goalMarkers` goes back to checking only the point. The `top: 100` assertion can stay as the "fits" half. This is one number, with no new case.

### Could improve
1. The horizontal and bottom halves of the box check have no assertion. A second `free` with `right` just under `300 + half` would cover the side. That is optional, and it should be an assertion in the same case, not a new one.
2. Round 1's could-improve items 2 (overlapping pills) and 3 (arrows under an open sound popover) still stand. Josh did not choose label dodging, so item 2 stays his to call after play.

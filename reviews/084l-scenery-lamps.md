ticket: 084l-scenery-lamps
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Every building the conversion wires to the job as scenery (`converted.scenery`) gets the same bulb a numbered building has, at its drop. The bulb is lit while its hidden lamp draws power and hollow while it does not, so a switch's "+n" can be counted on screen. The bulbs stay out of `OverlayIcon[]`, so nothing can click or hover them, they get no number, ring or symbol anchor, and they are drawn under everything else.

## Does the branch do it?
Read against `origin/main` (local `main` is stale). The diff touches `src/render3d/overlay.ts`, `overlay.test.ts`, `cityview.ts` and the ticket.

1. **`overlaySceneryIcons`: met.** `overlay.ts` adds `OverlaySceneryIcon`, `SCENERY_ICON_SCALE = 1`, `sceneryDrops` and `overlaySceneryIcons`. Icons come in `Object.entries(scenery)` order, each at `placePoint({ building }, layer)`. There is no icon for a building with no drop, one behind the camera or off the canvas, or one a file lamp's `{ building }` place stands on (that last skip is in `sceneryDrops`). Each icon's look is `nodeLook(state, lamp)` with `type: "lamp"`, `target: false`, `faulted: false`. Two buildings that share `s~1` get one icon each. The nudge uses the same single-step `OVERLAY_NUDGE` rule as `overlayIcons`: first against the file icons, then against earlier bulbs. The test is "scenery bulbs (084 L)" in `overlay.test.ts`. It extends `mini()` with drops for b1, b2 and b3 plus the four-entry `scenery` map the ticket specifies. It asserts b1 and b2 lit, b3 hollow, all `lamp` and not target, and no b4. It asserts that b3, which lands on the feed's icon at (100, 300), moves to `100 + OVERLAY_NUDGE`, and that a narrower canvas (width 55) leaves only b1. That is 1 case, as counted. I ran it: `overlay.test.ts` gives 24 passed. The 4.6 s slow case is the existing 081 E2 `loadCityView` case, not this one.
2. **Out of the picks and the anchors: met, by construction.** In `cityview.ts`, `sceneryBulbs` is a local inside the frame. Only `paintOverlay` is given it. `overlayLabels(icons, breaks, …)`, `overlaySymbols(nodeById, icons, …)` and `hitTest`'s `cityHit({ icons, breaks, pick })` still get only `icons` and `breaks`, and `placeAt` does not see the bulbs either. So a click on a bulb falls to the 3D pick, and a bulb gets no label, idle ring or anchor.
3. **Drawn, under the rest: met in code.** `paintOverlay` gains a trailing `scenery = []` parameter and draws each entry with `drawNodeGlyph(c, b.spec, b.x, b.y, b.size)` before the breaks, icons, labels and markers. `SCENERY_ICON_SCALE` is exported.
4. **Seen on s02 and on a busy stage: partly seen, the rest is Josh's.** The main session's browser check on s02 shows hollow bulbs on the unnumbered buildings at the start (1 of 4). After the `sw_corner` throw it showed exactly two lit bulbs (Building 3's and the house between the switches) at 2 of 4, which is the case Josh raised. Not yet seen: the `sw_pump` throw, s25, a brownout, and clicking or hovering a bulb. Clicking and hovering hold by construction (criterion 2). In a brownout a bulb's spec is built the same way as a numbered lamp's (`specOf` gives a lamp the same fields), so it should read the same. The s25 check is Josh's to play.

**The sixth parameter `drops`.** It is outside L's listed signature, but I accept it. The ticket also asks for the drop points to be "found once per circuit build and cached, not searched every frame". A defaulted optional parameter keeps the function pure and keeps the five-argument call working, which the test uses. In `cityview.ts`, `layer` and `converted` are `const` for the renderer's whole life (`createCityPlayRenderer3d`, lines 764 to 766), so `sceneryDropPoints ??= sceneryDrops(converted, layer)` really is once per build. `sceneryDrops` is an extra export in the same file and needs no other folder.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no new dependency, no file outside the ticket's list, and no GDD Decided rule touched.
- The file-lamp skip is in `sceneryDrops`, not in `overlaySceneryIcons`. A caller that built its own `drops` map could bypass it. The only caller passes `sceneryDrops`'s output, so this does not happen today.
- Nothing the branch adds needs taking across to the 3D game: it is renderer overlay only.

## Must fix
none

## Could improve
1. `tickets/084-first-play.md` (Interfaces, for the lead-architect): list `sceneryDrops(converted, layer)` and `overlaySceneryIcons`' optional `drops`, so the next section codes against what was actually built.
2. `src/render3d/overlay.ts`: the file-lamp skip could move into `overlaySceneryIcons`, or the `drops` doc could say it must come from `sceneryDrops`, so a hand-built map cannot put a scenery bulb over a numbered one. Comment-level only; no new test is needed.

ticket: 092-moon-brightness
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A Brightness slider in the settings gear, under Volume, with a range of 100% to 250% of today's night light and 125% by default. One factor scales the night ambient, the moon light and the moon's halo, live in every tier (Fastest through `drawRev`). The value is saved under `rest-circuits.moon.v1`, read once by main.ts, and followed by the title. The PR adds 2 test cases.

## Does the branch do it?
**R1**
- *One factor scales the night's fill.* `setMoonBrightness(scene, percent)` in `src/render3d/lightrig.ts`:
  - It clamps to `MOON_BRIGHTNESS`, with a non-finite value read as the default.
  - It stores the value in `scene.userData.moonPercent`.
  - At night (`LIGHT_MODES[id].sky`) it scales the rig's ambient and moon light, and `uHalo` as `min(1, halo x p/100)`. In day it only stores.
  - `applyLightMode` reads the stored percent for the ambient (night only), the moon light and the halo. So a rebuild, or day and back, keeps it.
  - A scene that was never set reads 100, so the existing tests are unchanged.
  - No light is added, and tone mapping, exposure, the background and the fog are untouched.

  The new case in `lightrig.test.ts` covers 200 (ambient, moon and halo doubled), a rebuild, a day trip with the light count unchanged, the clamp at 999, and exact base values at 100. Its name states the rule. Met.
- *The play view takes it live, in every tier.* `MapRenderer3d.setMoonBrightness?` is in `renderer.ts`. `cityview.ts` (line ~1859) calls the rig and bumps `drawRev`, which goes into the Fastest draw key (`k.rev = drawRev`, line ~1714). So Fastest draws the next frame. The code meets this; the Fastest browser check is still open (the main session did not check it).
- *The title follows the saved setting.* `TitleViewOptions.moon?` is in `titleview.ts`. `title3d.ts` applies `opts.moon ?? MOON_BRIGHTNESS.default` after the first `applyLightMode` and after the rebuild's. There is no setter. Met in code; the browser check at a saved value is open.
- *The fill cap moves, as Josh chose.* The `nightsky.test.ts` case is unchanged and has the comment, with Josh's words. `light-and-accessibility.md` section 11 has the one sentence. Both files are in R1's file list, so the doc change is in scope. Met (see Could improve 1 on the wording).
- *The lit things still read at the top.* This one is browser only. The main session saw lit windows, wires and markers read at 250 on s06 in High. The brownout dip at 250, the Relight cascade, and stage 01 at 100 and 125 are not checked yet. That is Josh's eye, not a code gap.

**U1**
- *Read and write.* `readMoonBrightness`, `writeMoonBrightness`, `sliderToMoon` and `clampMoon` are in `src/ui/quality.ts`, using core's key and range:
  - Absent, blank, junk, "NaN", a null storage or a throwing storage all read 125.
  - Out of range clamps to the nearest end.
  - A write stores `String(Math.round(...))`, and returns false for missing or refusing storage and for NaN.

  The one case in `quality.test.ts` covers all of these, plus the four `sliderToMoon` examples the ticket names. Met.
- *The slider.* In `src/ui/index.ts` `mountSound`, the row is appended right after `volume` and before the Graphics row. It is a `label` "Brightness" holding an `input type=range`, with min, max and step from core, `aria-label="Brightness"` and `aria-valuetext="<n>%"`. It is drawn only when `deps.moon` is given. The open and close and Esc logic is untouched. Since the row sits after Volume in the DOM, Tab reaches it after Volume. Met in code; the keyboard check is Josh's.
- *Live.* `UIDeps.moon?` exists. On `input`, the value goes through `sliderToMoon`; null is ignored; a number is written and passed to `onChange`. Met.

**U2**
- *One value for the page.* `src/main.ts` reads `moonPercent` once, before `startScreens` and `open`. It passes `moon: moonPercent` to `createTitleView`, and calls `renderer.setMoonBrightness?.(moonPercent)` right after `setRenderTest`. It passes `moon: { percent, onChange }` to `mountUI`, and `onChange` updates `moonPercent` and the renderer. `mountUI` and the renderer are both made in `open()`, so `onChange` holding the local `renderer` (not `session.renderer`) is the same object, and a map switch re-mounts with the current percent. Met.
- *A reload keeps it* and *the itch build*: browser only, not checked yet. The main session saw "250" saved under the right key.

**Tests:** 2 new `it(` cases, 0 rewritten, both in existing files. The three changed test files pass locally (22 tests, about 1 s).

## Rule conflicts and risks
- No `src/grid/` or `src/night/` change. No new dependency. No GDD rule touched. `numbers.md`, `NIGHT_SKY` and `LIGHT_MODES` are unchanged.
- Every file changed is in the ticket's lists. `src/core/moon.ts`, `src/core/index.ts` and the `tickets/rules-coverage.md` row (092 R1, under capacity and brownout) came in the architect's cut commit b5a3b80, not from a builder. So the rules-coverage row the ticket promises is present.
- render3d clamps on its own rather than importing ui's `clampMoon`. That is right for the folder rules.
- Risk, for Josh's eye only: at 250 the contrast between unlit walls and the brownout dip narrows. The ticket already names this as a browser check, and it has not been done yet.

## Must fix
none

## Could improve
1. `docs/city-style/light-and-accessibility.md`: the ticket asked for the sentence to cite "(ticket 092; Josh, 29 Nov 2026, on a card: "100% to 250%")". The doc sentence leaves out the citation; the test comment has it. Adding it would keep the source of the moved cap traceable from the style doc.
2. `src/render3d/title3d.ts`: the second `setMoonBrightness` after the rebuild's `applyLightMode` is redundant, because `applyLightMode` already reads `userData.moonPercent`. It is harmless and the ticket asked for it, so this is only a note.

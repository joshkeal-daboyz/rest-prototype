ticket: 084-ti3-tip-icons-box
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
TI3 (ticket 084, section TI): the tips box builds each line from `tipLineParts`. Each `{kind}` token becomes a small canvas, drawn once at the device pixel ratio (capped at 2) by the renderer's `drawTipIcon`, which `main.ts` passes as `mountTipsBox`'s third parameter, and read aloud through `TIP_ICON_WORDS`. Criterion 4 was added after TI2b. It makes each canvas `tipIconWidth(c, kind, TIP_ICON_PX)` CSS px wide, passed as the fourth parameter, and square when that parameter is not passed. Callouts and guide steps stay unchanged.

## Does the branch do it?
This is round two. The first review is the version of this file at 35bf203, with 0 must-fix. Since then, commit 3316dcb has landed criterion 4 and the first review's could-improve 2. Against `origin/main` the diff touches `src/main.ts`, `src/ui/onboarding.ts`, `src/ui/onboarding.test.ts` and this review.

- **Criterion 1, icons drawn inline (browser).** Unchanged from round one. `tipIconNode` in `src/ui/onboarding.ts` makes a `canvas.tip-icon` with `role="img"` and calls the drawer once. Without a drawer it falls back to a word `<span>`. `src/main.ts` passes `drawTipIcon` as the third parameter, which is now how the re-cut criterion names it.
- **Criterion 2, read aloud (test).** Unchanged. The one case in `src/ui/onboarding.test.ts` (`describe("tipLineView")`) checks the parts in order, `feed` read as "power source", and a word for every kind in `TIP_ICONS`.
- **Criterion 3, seen (browser).** Left to the main session. Callouts and the guide bubble are not in the diff.
- **Criterion 4, readings as wide as their text (browser).** `tipIconNode` now takes a `TipIconWidth` and calls `width(c, kind, TIP_ICON_PX)` to get the CSS width. Without that function, or without a context, it uses `TIP_ICON_PX`, so the canvas is square as the criterion asks. The height stays `TIP_ICON_PX`. `mountTipsBox` gains `tipIconWidth?` as its fourth parameter, and `src/main.ts:247` passes the renderer's `tipIconWidth` beside `drawTipIcon`. The canvas and the drawing agree on the box:
  - In `src/render3d/tipicon.ts`, `drawTipIcon` centres at `tipIconWidth(c, kind, size) / 2`, so it draws in the same box the canvas is sized to.
  - `tipIconWidth` sets its own font inside `save`/`restore` before it measures. Measuring before `canvas.width` is set is therefore safe, and the resize clears nothing the drawing needs, because the transform is set after the resize.
  - The ui still imports nothing from `src/render3d/` (only `../core`, `./blockers`, `./logic`).

  The main session's browser check covers the criterion's setup: s03's "2 of 3" is legible at pixel ratio 1.5, and s20's two-icon line wraps cleanly.
- **Could-improve 2 from round one** is applied. The backing store is `Math.round(cssW * dpr)` by `Math.round(TIP_ICON_PX * dpr)`, and the transform is `deviceW / cssW` by `deviceH / TIP_ICON_PX`. At a fractional ratio the drawing now fills the whole backing store, so the edge is no longer cropped. That closes the round-one risk.

**Test count.** Still 1 case added against `origin/main`; criterion 4 adds none, as the ticket says. `src/ui/onboarding.test.ts` passes: 8 tests in 675 ms with `--maxWorkers=2`.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no new dependency, no GDD rule touched. All three code files are among the ticket's listed files, and nothing in `src/render3d/` or `src/core/` changed.
- The static import of `src/render3d/tipicon` from `main.ts` is the same small first-bundle cost noted in round one. `tipIconWidth` comes from the same file, so nothing new loads.

## Must fix
none

## Could improve
1. The round-one test note stands, optional: the `TIP_ICONS` loop repeats what `Record<TipIcon, string>` already forces. A check that no word contains "feed" would cover the half of T's rule the type cannot catch.

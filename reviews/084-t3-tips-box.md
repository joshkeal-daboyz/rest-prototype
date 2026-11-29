ticket: 084-t3-tips-box
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
On a stage whose file has `tips`, a modal box opens at the start (unless the stage was won before), holds the guide, the callouts, the map and the clock until "Got it", and a HUD Tips button reopens it, except during the Relight and on the win splash. The two pure functions `firstPlayOrder` and `tipsBox` each get one case (section T, T3; T-2 "Holds, always", T-3 "Until won").

## Does the branch do it?
Diff against `origin/main` (ba42029): `src/main.ts`, `src/ui/index.ts`, `src/ui/onboarding.ts`, `src/ui/onboarding.test.ts`. All are on T3's file list.

1. **`firstPlayOrder`**: in `src/ui/onboarding.ts`, pure. The test "runs the box, then the guide, then the callouts; a won stage runs the callouts only..." covers exactly the four shapes the criterion names. Met. `main.ts` does not call it (see Could improve 1). The criterion asks only for the pure function and its case. The order it describes is wired directly: the guide's `mayRun: () => !(tips?.open ?? false)` and the callouts' `blocked: ... || tipsOpen`.
2. **`tipsBox`**: pure, over `start`, `got-it`, `reopen`, `relight`, `win-splash` and `reset`. `start` opens it unless the stage was won; `got-it` closes it; `reopen` is refused while `blocked`; `relight` and `win-splash` close it and block it; `reset` keeps `open` and clears `blocked`. The test walks that sequence, the Relight's and the splash's refusal included, and a won start. Met. Clearing `blocked` on `reset` goes beyond "leaves it as it is", but it is needed: without it, Tips would stay dead after a reset that ends the Relight. `main.ts` dispatches `reset` only when `relightT` goes from non-null back to null, after a reset or an undo of the win. `play.ts:156` keeps `relightT` non-null for as long as the state is complete, so the block holds through the whole win splash. Reopening on the splash is refused.
3. **Drawn**: `mountTipsBox` builds a `role="dialog"`, `aria-modal` box in the DOM, with the title (`h2`), one `p` per line through `tipLineParts`, and a "Got it" button. The button is focused on open, and Escape closes the box. Enter works because it is a native button. Tab is trapped on it. Icon tokens leave empty `aria-hidden` `.tip-icon` spans for TI3, and the words stay. The Tips button in `src/ui/index.ts` is a real `button`, hidden unless `showTipsButton(true)`, which `main.ts` calls only when `entry.city.tips` is defined. It calls `onTips`, which dispatches `reopen`.
   - **The map takes no throw, repair or hover.** The backdrop is `inset: 0; pointer-events: auto; z-index: 20` over the ui root, so a pointer never reaches the canvas. `s.tips.blockers()` also returns the whole room into `renderer.setBlockers`. Pan's pointer and wheel listeners are on the canvas, so they are covered too.
   - **Callouts blocked**: `blocked: relighting || tipsOpen || guideView !== null`.
   - **Guide held until the box closes**: `createGuideRun`'s `update` returns null while `!mayRun()`, before it reads anchors or applies queued events, so no step shows. `guide.restart()` at mount only arms the guide, and step 1 shows on the first frame after "Got it". The guide also holds when the box is reopened mid-guide, and resumes on close.
   - **`MapOverlay.focus` is null while open**: `overlay.focus = tipsOpen ? null : focus`.
   - The rest is a browser check (criterion 5), which the main session did on s01.
4. **Clock holds**: `s.play.tick(tipsOpen ? 0 : dt)`. Nothing changes in `src/play/`. A box that is open never coexists with the Relight, because `relight` closes it, so holding the tick never stalls a Relight. This is a browser check on s20, which is Josh's.
5. **A first play**: browser, Josh's. On the code, a won stage starts closed (`start` with `won: progress.has(id)`) and keeps the Tips button.

Tests: `npx vitest run --maxWorkers=2 src/ui/onboarding.test.ts` gives 7 passed (2 of them new). The branch adds 2 cases, as the ticket counts, well under 15. Both carry the rule in their names and would fail on a broken criterion.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no change to `src/render3d/`, `src/core/`, `src/play/` or `puzzles/`, and no new dependency. The ui now takes `tipLineParts` from `../core`, which is allowed.
- *The Relight can't be interrupted* holds: the box closes on `relight`, and Tips is refused until the Relight is gone.
- The modal covers the HUD, so Undo, Reset and the parts panel can't be clicked while it is open. That fits "nothing else on screen talks over it", and "Got it" is one click away.
- Document-level key listeners still act behind the box. Arrow keys, Home, F and +/- pan or zoom the camera (`src/play/pan.ts:109`), and the load-numbers key toggles the numbers (`main.ts` `onLoadKey`). None of these is a throw, repair or hover, so no criterion breaks, but the box is less modal than its `aria-modal` says.

## Must fix
none

## Could improve
1. `firstPlayOrder` is exported and tested, but nothing in the game calls it, so its test does not cover the order the player meets. That order lives in `mayRun` and `blocked` in `src/main.ts`. Either derive the wiring from it (for example `guideEligible` and the first `start` from `firstPlayOrder(...)`), or say in its doc comment that it is the specification and the page enforces it through `mayRun` and `blocked`. The current comment ("the page reads the same order from the box's and the guide's own state") half says this.
2. While the box is open, ignore the camera and load-number keys. For example, the dialog's keydown handler could `stopPropagation` the keys it does not handle, or `pan.ts`/`onLoadKey` could skip events whose target is inside `.tips-backdrop`. Today focus sits on "Got it" inside the dialog, so a dialog-level handler would catch them. Optional: the ticket bars throw, repair and hover, not panning.
3. On close, focus is left on the now-hidden "Got it", so it falls to the body. Return it to the Tips button when the box was reopened from there, for keyboard players.
4. In the `reset` case of `tipsBox`, say in the doc comment that it also lifts the Relight's block. The ticket's wording ("leaves it as it is") reads as a pure no-op.

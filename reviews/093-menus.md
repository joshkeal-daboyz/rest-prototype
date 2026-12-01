ticket: 093-menus
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
The splash stands at the title's camera and sky turn, so the moon never moves at the fade. The main menu is the name with the stages panel under it, and the panel's Back becomes Quit. In play, the Map dropdown, Download log and Tips button go. The gear gets Stage Select and Quit (both refused during the Relight), a saved "Show Tips/Tutorials" box and a "Show load numbers (V)" box. The HUD's corners are tidied: Undo and Reset top right; "Power Sources" and "Goal" top left.

## Does the branch do it?
**R1**
1. Moon does not move: met. `titleCamera(poses, mode, t)` in `src/render3d/title3d.ts` returns `poses.title` and `titleTurn(t)` for both modes, and `draw()` uses it. The settle ease, `splashTurn`, `nearTurn`, `settleBlend`, `skyOnly`, `TITLE_SETTLE_S` and `splash_pitch_deg` are deleted. The rewritten case in `title3d.test.ts` projects the moon through `titleCamera` for "splash" and "title" over one sway, at 1287/1178 and 16:9, within 0.005, as the ticket specified.
2. Sky only on the splash: met in code. `ground.visible = false` at build, and `setMode` and `draw` show ground and city only in "title". Browser check is Josh's.
3. Browser only.
4. Met. `titleview.ts` comments for `TitleMode` and `setMode` describe the new difference.

**U1**
1. Main menu: met. `screens.ts` has a `screen-menu` group with name and panel, `goMenu` fills and focuses the Stage dropdown, and Enter on it still plays. `TITLE_ITEMS`, `menuStep`, `title-menu` DOM and CSS are gone, and the Esc handler is removed. `menuStep`'s case is removed from `logic.test.ts`.
2. Quit: met. `select-quit` calls `toExit()`, and a key or click on the exit line calls `goMenu(false)` behind the `SETTLE_MS` guard.
3. Start anywhere: met. `ScreensDeps.start`, `backdrop.setMode(start === "splash" ? "splash" : "title")` before the first draw, and `startScreens(m, start)` in `main.ts`.

**U2**
1. No Map dropdown: met. The picker, `paintPicker`, `refreshPicker`, `onPick`, `isOpen`, `mapLabel` and its 2 cases are gone. `isOpenNow` still guards the first open and `?puzzle=` (`main.ts` 563-564).
2. No Download log: met. `CONTROL_ACTIONS` is Undo and Reset, `ACTION_ICON_SVG.log` and `downloadLog()` are gone, and `exportLog` is left in `src/play/`. The 2 `controls.test.ts` cases are rewritten.
3. Stage Select and Quit in the gear: met. `canLeave` is in `logic.ts`. The `leave-row` buttons sit at the bottom of the popover. `render()` runs on every `ui.update()`, so `disabled` and the "Wait for the Relight" title track the Relight live. Clicks check `allowed()`, and `leaveStage` in `main.ts` checks `canLeave(s.relightStarted, s.winShown)` again. The new `canLeave` case covers before, during, on the win splash and after a Reset. It is named for the rule.
4. Where they go: met. `leaveStage` detaches the session, `startScreens` hides `#ui`, makes a new title backdrop and mounts on "menu" or "exit", and `fill()` reads the current progress. The click that pressed the gear button also bubbles to the newly added document listener, but `live()` (300 ms settle) swallows it, so Quit does not jump straight back to the menu.

**U3**
1. Setting: met. `readTipsShown` and `writeTipsShown` use `TIPS_STORAGE_KEY = "rest-circuits.tips.v1"`, and only `"off"` reads off. The new `quality.test.ts` case covers absent, junk, refusing storage, and off and on round trips. Clear progress does not touch it.
2. Checkbox: met. "Show Tips/Tutorials" sits after Brightness and before Graphics, and is drawn only when `deps.tips` is given.
3. Coverage: met. `firstPlayOrder(..., shown)` returns `[]` when shown is false (its rewritten case has the line). `main.ts` dispatches `start` only when the order holds "tips". `guideEligible` includes `tipsShown`, and the callouts get `blocked: ... || !tipsShown`, so no callout shows and none is marked seen.
4. Mid-stage: met. Unticking dispatches `got-it`, `guide.skip()` and `callout.dismiss()`. Ticking dispatches `reopen`, which `tipsBox` refuses while blocked (Relight and win splash). The guide returns on the next open or Reset through `guideEligible`.
5. No Tips button: met. `action-tips`, `showTipsButton` and `onTips` are deleted, and `reopen` stays.

**U4**
1. Corner: met in code. `.action-log` margin and `.action-tips` rules are gone. The narrow `.hud-left` right inset is 94 px with the comment, `.hud { top: 8px }` is set at 600 px and below, and `.picker` rules are gone. Layout is a browser check.
2. "Goal": met. The heading text changed, the id and `aria-labelledby` are kept, and the comments are reworded. No "Priests want lit" is left in `src/`.
3. "Power Sources": met. An `h2.label` sits over the capacity and battery readouts. The "Show load numbers (V)" box sits under the tips row, and `onChange` sets `numbersOn` and redraws. V calls `ui.showLoadNumbers`, which now ticks the box. Neither is saved, and `numbersOn` is reset per `open()`. `loadKeyText` is deleted.
4. Left column order: met. `hudLeft.append(powerHeading, capacityEl, batteryEl, targetsHeading, targetsEl)`.

**Tests:** 2 new (`canLeave`, the tips setting), 4 rewritten (title3d 1, controls 2, onboarding 1) and 3 removed, so 6 count against the cap, matching the ticket. No new file and no whole-city check added. I ran the 5 changed files with `--maxWorkers=2`: 86 passed in 9.1 s.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, and no new dependency. Every file touched is in the ticket's list.
- The Relight can't be interrupted: held. The buttons are disabled live, the click checks `allowed()`, and `main.ts` checks again. Ticking tips is refused while blocked.
- Session-log loss (brief prototype list, 030) is Josh's own call (Q3) and is recorded in the ticket. It is not a GDD Decided rule.

## Must fix
none

## Could improve
1. `index.html` line 109 still has `.screen-title { position: absolute; inset: 0; }`, which nothing uses now. Delete it.
2. Leaving for the screens keeps the old HUD's document listeners until the next `mountUI`: the popover's capture-phase Esc and, from the win splash, `onSplashKey`. Both only act on the hidden HUD, so I found no effect on the menu. Dropping them in `leaveStage` (or a `ui.dispose()`) would be cleaner, though that is beyond this ticket.
3. The R1 test checks that `titleCamera` gives both modes the same moon. It would not catch `draw()` bypassing `titleCamera`. That is what the ticket asked for, so this is a note, not a gap.
4. The ticket's `tickets/rules-coverage.md` line for 093 U2 ("Stage Select and Quit are refused during the Relight") is not on the branch. It is the architect's file, so the main session should see it added.

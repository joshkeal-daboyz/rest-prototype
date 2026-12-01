# 093 · The main menu is the stage list, the settings gear takes Stage Select, Quit and Tips, and the HUD is tidied

owner: renderer (R1), ui (U1, U2, U3, U4; each includes `src/main.ts` and `index.html`)
status: done. Merged by PR #190 on 1 Dec 2026 (Josh, on a card: "Merge"). G1: Josh, 1 Dec 2026, on a card: "Approve (Recommended)" (after an earlier "Not now"). Q1 to Q7 are answered (below).
branch: ticket/093-menus (one PR; sections built in order R1, U1, U2, U3, U4; see "Sections and PRs")

## Josh's words (1 Dec 2026, in chat, with two screenshots)
The splash ("Uronacid" on the night sky, the moon low and left under the word) and the title ("Rest: Circuits", the moon top-centre, the building on the right, "start" and "exit" bottom-left):

> "I would like to update the splash screen and main menu. The logo looks good, but the position of the moon should align with where it stops for the main menu.
> 1. For the main menu, get rid of "start" and "exit" and replace with the stages menu.
> 2. Replace "back" with a "quit" button on the stages menu.
> 3. Add a "Stage Select" and "Quit" button to the settings menu.
> 4. Remove "Download log"
> 5. Remove "Stage Select""

Added the same day, relayed by the main session:

> "6. Add "Show Tips/Tutorials" to the settings menu as an item that's checked by default. Remove "Tips" from the UI."

Added the same day, after the first card, relayed by the main session:

> "7. Re-align Undo and Reset in the top right corner.
> 8. Replace "Priests want lit" with "Goal"
> 9. Replace "V: load numbers" with "Power Sources"
> 10. Re-align both Move both "Power Sources" and "Goals" to the top left corner."

## Josh's answers (1 Dec 2026, on cards, relayed by the main session)
- **G1 (093 start):** first "Not now"; then, after items 7 to 10 (U4) were added and Q6 and Q7 answered, "Approve (Recommended)", on a card, 1 Dec 2026.
- **Q1, how the splash holds the moon:** "Menu's camera (Recommended)". R1 is built as written.
- **Q2, which "Stage Select" goes:** "Map dropdown (Recommended)". U2 criterion 1 is built as written.
- **Q3, the session log:** "No download (Recommended)". The button and `downloadLog()` go; `exportLog` stays in `src/play/` for its tests.
- **Q4, what "Tutorials" covers:** "All three (Recommended)": the tips box, the guided start and the first-time callouts.
- **Q5, the checkbox's words:** settled by Josh's own wording, with no card. The checkbox reads **"Show Tips/Tutorials"**.
- **Q6, the V key's hint:** "Checkbox in the gear (Recommended)". U4 criterion 3 is built as written.
- **Q7, "Goal" or "Goals":** "Goal (Recommended)". The heading reads "Goal" on every stage.

## Goal
A player opens the game and sees the splash with the moon already where the main menu will show it. When the splash fades, the moon stays put and the building fades in. The main menu is the game's name with the stages panel straight under it, with no "start" and "exit" step. The panel has Play, Clear progress and **Quit**. Quit shows the goodbye line, and a click goes back to the menu. In play, the top-left Map dropdown, the Download log button and the Tips button are gone. The settings gear has **Stage Select**, which returns to the main menu with no splash, and **Quit**, which shows the goodbye line. It also has a **Show Tips/Tutorials** checkbox, ticked by default and saved in the browser. Unticked, no tips box, guide or first-time callout opens. The HUD is tidied too. Undo and Reset sit flush in the top-right corner. The top-left corner holds just two blocks: **Power Sources** (the feed readouts) and **Goal** (the lamps the priests want lit).

## What is there today (read 1 Dec 2026 on `chore/itch-release-agent`, 10f588e, which matches main's code)
- **The screens** (`src/ui/screens.ts`, 081 T3) run as splash, then fade, then title, then select, with exit as a separate screen. The title's items are `TITLE_ITEMS = ["start", "exit"]` (`src/ui/logic.ts`), moved by `menuStep`. The select panel has a Stage dropdown, Play, Clear progress and Back, and Esc also goes back to the title. The exit screen shows `EXIT_LINE`, "Rest: Circuits is closed. You can close this tab.", and any key or click goes back to the title (T-Q2, "Goodbye line"). `startScreens` in `src/main.ts` mounts the screens once, before play. `playStage` closes them, and nothing in play can bring them back.
- **The backdrop** (`src/render3d/title3d.ts`, 081 T1). The splash uses `poses.splash` (pitch 30 degrees, no ground in view) and `splashTurn(t)`, a sky that keeps drifting. The title uses `poses.title` (pitch 6 degrees) and `titleTurn(t)`, which holds the moon 4 degrees east of north and sways it 3 degrees either side over 40 s. `setMode("title")` eases the camera pitch and the sky's turn over `TITLE_SETTLE_S` (1.5 s). So today the moon is somewhere else on the splash and slides into place after the fade. That slide is what Josh saw.
- **In play** (`src/ui/index.ts`):
  - Top left: the Map dropdown `#map-picker` (081 U1/U2), with 086's `isOpen`, its disabled "· locked" options and `refreshPicker`.
  - Top right: `CONTROL_ACTIONS` gives Undo, Reset and Download log (030), and the Tips button `action-tips` (084 T3, `showTipsButton`, `onTips`).
  - The gear popover (`mountSound`, 087): mute, Volume, Brightness (092), Graphics, Show frame rate and Show details.
  - `downloadLog()` saves `play.exportLog()`. `exportLog` is `src/play/`'s and is read by four `src/play/` test files, so it stays.
- **Onboarding** (`src/ui/onboarding.ts`, 084 C, D2, T3). `firstPlayOrder` runs the tips box, then the guide, then the callouts, and a won stage gets the callouts only. `tipsBox` opens the box at the start unless the stage was won, and the Tips button's `reopen` is the only way back to a won stage's tips.
- **The HUD's left column** (`index.ts` ~672 to 718, `.hud-left` in `index.html`) holds, from the top:
  - the Map dropdown;
  - the load-key line, `loadKeyText(on)` from `src/ui/preview.ts`: "V: load numbers", or "V: load numbers (off)" (081 V4; V-Q5, "On, a key hides it (Recommended)");
  - the capacity readouts and the battery readout;
  - the "Priests want lit" heading (`.label`, `#targets-heading`) and the targets list.

  No test reads "Priests want lit" or `loadKeyText`; the words appear only in comments in `main.ts` and `index.ts`. The V key is `LOAD_KEY` and `isLoadKey` in `preview.ts`.
- **The HUD's right column** (`index.ts` ~720, `.hud-right`) holds Undo, Reset, Download log and Tips. Download log has `.action-log { margin-left: 12px }`, which sets it apart (030). At 600 px and below the buttons are 40 px squares, and `.hud-left` stops `152px` short of the right edge to leave room for three buttons and the log's gap.
- **The 086 gate.** The stages panel lists only the won stages and the next one (`stageList`), so it cannot skip a stage. The Map dropdown was 086's "hole", which its `isOpen` closed. With the dropdown gone, the gate holds through the panel alone. `isOpenNow` still guards `?puzzle=` and the first stage on a dev address.

## Where this changes earlier tickets (Josh's words above decide each; none is a GDD Decided rule)
- **081 T3** (the title's start/exit, the select's Back, Esc back to the title, exit back to the title) is replaced by items 1 and 2. **081 T1**'s "splash pose: no ground in view" and its drifting splash sky are replaced by the moon alignment (R1; see Q1).
- **081 U1/U2** (the picker) and **086** criteria 3, 5 and 6 (the dropdown's disabled options, `refreshPicker`, Josh's check from the dropdown) lose their object (item 5). The gate itself, 086's rule that a stage opens once the one before it is won, still holds through the stages panel.
- **030** (Download log as the third button) is reversed by item 4. The brief's prototype list says "A session log: every throw and repair in order, downloadable, so a cold playtest leaves data". Its "Done when" also leans on the session log for the cold playtest of maps 1 to 4. The log stays in `src/play/`, but with no button nobody can download it (Q3).
- **084 T3** ("a Tips button reopens it"; Josh, 28 Nov 2026: "Open at start, closable (Recommended)") is replaced by item 6. Ticking the box again does what the Tips button did (U3).
- **081 V4** (the HUD line that names the V key and says whether the numbers are on) is replaced by item 9. Josh's words don't mention the V key itself; where its hint goes is Q6.
- **"Priests want lit"** (the targets heading since the first HUD) becomes "Goal" by item 8. The brief's "the priests' request" is design prose, not a Decided rule, and is left alone.

## Rules this ticket holds
**The Relight can't be interrupted** (a GDD Decided rule). Stage Select and Quit would end a stage in the middle of its Relight, so both are refused from the Relight's start until the win splash shows (U2 criterion 3). Ticking the tips box during the Relight does not open the tips box, because `tipsBox` already refuses `reopen` while blocked (U3). On approval, `tickets/rules-coverage.md` gets one more entry on that row: "093 U2 (Stage Select and Quit are refused during the Relight, criterion 3, test)". No other rule moves.

## Sections and PRs
One pull request, `ticket/093-menus`, built in this order: **R1** (renderer), **U1**, **U2**, **U3**, **U4** (ui). It adds **2** test cases, rewrites **4**, and removes **3** (`menuStep`'s case and `mapLabel`'s two), so 6 count against the cap of 15. U4 adds none. All of them are in existing files, so there is no new file's time to report. U1's `start` option is what U2's Stage Select and Quit call, so U2 comes after U1. If a builder finds the section before it missing or different, it stops and the ticket is re-cut.

### R1 · The splash's moon is where the title's moon stops (renderer)
1. [ ] **The moon does not move at the fade.** Per Q1 (Josh: "Menu's camera (Recommended)"): on the splash, the camera stands at the title's pose (`poses.title`, pitch 6 degrees), and the sky turns by `titleTurn(t)`, the same turn and sway the title uses. So at every moment the moon is at the screen point it holds on the title. `setMode("title")` no longer eases the pitch or the turn. It only shows the building and the ground, and U1 fades them in with the canvas as today. `splashTurn`, `nearTurn`, `settleBlend` and `TITLE_VIEW.splash_pitch_deg` may be deleted if nothing else reads them (`skyOnly` too). **test**: 1 case rewritten in `title3d.test.ts`. The "title pose ... splash pose: no ground in view" case keeps its title-pose checks. Its last lines (`nearTurn` and `skyOnly`) become a check that, for t over one sway, the moon's projected point in the splash's pose and turn equals the title's within 0.005 at both aspects. The check uses the exported pose and turn functions the view itself uses, so it fails if the splash's pose or turn drifts from the title's.
2. [ ] **The splash shows sky only.** The ground box and the city group are hidden in splash mode. The ground is not in `city.group` today. The part of the screen below the horizon shows the sky dome as it is, with no grey box and no building. **browser**: `?title=splash` in the dev pane: night sky and moon only, and the moon is at the same point as on `?title=title`. Screenshots of both go to Josh.
3. [ ] **The word and the moon.** **browser**: on a plain `/`, "Uronacid" and the moon are both readable on the splash, and at the fade the moon does not jump or slide. If the word covers the moon's disc at 16:9 or at Josh's window (1287 x 1178), the builder reports it with a screenshot and does not move the word or the moon on its own.
4. [ ] `titleview.ts`'s comments (`TitleMode`, `setMode`) say what the modes now differ in. **no test**.

### U1 · The main menu is the stages panel; Back becomes Quit (ui)
1. [ ] **The main menu** (item 1). After the splash, the screen shows the game's name (`TITLE_NAME`, where it is today) and the stages panel (the "Stages" heading, the Stage dropdown, Play, Clear progress, Quit), with no "start" or "exit". Focus goes to the Stage dropdown, and Enter on it plays, as today. `TITLE_ITEMS`, the `title-menu` DOM and CSS, and `menuStep` (if nothing else reads it) are deleted. The `select-head` stays "Stages", so the panel keeps its own heading under the name. Esc on the menu does nothing. The panel's position in `index.html` may move so it sits under the name and clear of the building on the right. The bottom-left spot where start/exit stood is free for it. **test**: `menuStep`'s case in `logic.test.ts` is removed if `menuStep` goes. **browser**: plain `/`, the splash fades into the name and the panel, and Tab reaches the dropdown, Play, Clear progress and Quit in order.
2. [ ] **Quit** (item 2). The panel's Back button becomes **Quit** (`select-quit`). It shows the goodbye line, `EXIT_LINE`, unchanged: "Rest: Circuits is closed. You can close this tab." A browser tab the player opened cannot close itself, so the 081 T-Q2 line still fits. Any key or click on the goodbye line goes back to the main menu, after `SETTLE_MS` as today. **browser**.
3. [ ] **The screens can start anywhere.** `ScreensDeps` gets `start?: "splash" | "menu" | "exit"` (default `"splash"`). With `"menu"` or `"exit"`, there is no splash and no fade. The backdrop is set to `"title"` before its first draw, so it appears with no ease, and the screen opens on the menu or the goodbye line. `startScreens(m)` in `src/main.ts` takes the same argument and passes it through. **no test** (DOM; U2's browser checks use it).

### U2 · In play: the HUD loses the Map dropdown and Download log; the gear gets Stage Select and Quit (ui)
1. [ ] **No Map dropdown** (item 5; Q2, Josh: "Map dropdown (Recommended)"). `#map-picker`, its label, `paintPicker`, `refreshPicker`, and `UIDeps`'s `onPick` and `isOpen` are deleted. `main.ts`'s `onPick` and both `refreshPicker` calls go too. `mapLabel` and its two cases in `logic.test.ts` are deleted if nothing else reads them. `?puzzle=` in a dev build still opens any stage, and the win splash's Next still opens the next one. **test**: `mapLabel`'s 2 cases removed. **browser**: no dropdown in the HUD (U4 checks the corner's layout).
2. [ ] **No Download log** (item 4; Q3, Josh: "No download (Recommended)"). `CONTROL_ACTIONS` is Undo and Reset, in that order. `ACTION_ICON_SVG` loses `log`, and `downloadLog()` is deleted from `index.ts`. `src/play/`'s `exportLog` stays, since its tests read it. The corner's layout and the narrow-screen inset are U4's. **test**: 2 cases rewritten in `controls.test.ts`: "has the settings gear and the three action icons" (now undo and reset) and "lists Undo, Reset and Download log" (now Undo and Reset).
3. [ ] **Stage Select and Quit in the gear** (item 3). The gear's popover gets a row of two buttons, **Stage Select** and **Quit**, at the bottom. They use the popover's button style, and each is labelled in text. `UIDeps` gets `onStageSelect(): void` and `onQuit(): void`. A pure `canLeave(relightStarted: boolean, winShown: boolean): boolean` in `src/ui/logic.ts` is true unless the Relight has started and the win splash is not yet showing. While it is false, both buttons are `disabled`, with a `title` that says "Wait for the Relight". `main.ts` checks it again before acting. *The Relight can't be interrupted.* **test**: 1 new case for `canLeave`: before the Relight it is true, in the Relight false, on the win splash true, and after a Reset true.
4. [ ] **Where they go.** Stage Select: `main.ts` detaches the session (as `open()` does), hides the HUD, makes a new title backdrop and calls `startScreens(m, "menu")`. The stages panel is refilled from the current progress, so a stage just won shows. Quit: the same, with `"exit"`; a click on the goodbye line goes to the menu. There is no confirm on either, since a stage in progress keeps nothing that a Reset would not lose. The popover's open, close and focus rules (087) are unchanged. **browser**: from stage 01 in play, Stage Select shows the menu with no splash, and Play opens a stage. Quit shows the goodbye line, and a click shows the menu. The gear, Volume and Brightness still work after a round trip. In the Relight both buttons are greyed, and on the win splash they work.

### U3 · "Show Tips/Tutorials" in the gear; no Tips button (ui)
1. [ ] **The setting.** `readTipsShown(storage)` and `writeTipsShown(storage, on)` in `src/ui/quality.ts`, beside the frame-rate flag, under `TIPS_STORAGE_KEY = "rest-circuits.tips.v1"`. Absent, junk or a refusing storage reads **on**. Only `"off"` reads off. That is unlike `readFlag`, which defaults to off. Clear progress does not touch it. **test**: 1 new case in `quality.test.ts`: absent, junk and refusing storage read on, written off reads off, and written on reads on.
2. [ ] **The checkbox.** In the gear's popover, a checkbox row **"Show Tips/Tutorials"** (Q5: Josh's own wording, exactly). It sits under Brightness and above Graphics, built like "Show frame rate". `UIDeps` gets `tips?: { on: boolean; onChange(on: boolean): void }`, and the row is drawn only when it is given. **browser**.
3. [ ] **What it covers** (Q4, Josh: "All three (Recommended)"). Unticked, the stage's **tips box**, its **guided start** and the **first-time callouts** do not open. `firstPlayOrder` gets a fourth argument, `shown: boolean`, and gives `[]` when it is false. **test**: `firstPlayOrder`'s case in `onboarding.test.ts` is rewritten to add one line for `shown` false. `main.ts` reads the setting once at start, as it reads `moonPercent`. It does not mount or start the tips box while the setting is off, and it does not restart the guide. It passes `blocked: true` to `nextCallout` for callouts. Callouts not shown are **not** marked seen, so they come back when the box is ticked again.
4. [ ] **Ticking it mid-stage.** Unticking closes an open tips box (as "Got it" does) and ends the guide for this visit (as Skip does), and the callout bubble is dismissed. Ticking it again opens the stage's tips box, as the Tips button did (`tipsBox`'s `reopen`, which is still refused in the Relight and on the win splash). The callouts resume on the next frame. The guide comes back at the next open or Reset of an unwon stage, as today. **browser**: on stage 01 with nothing saved, the box shows. Untick: it closes, and no bubble shows while playing. Tick: the tips box opens again. Reload: the setting holds.
5. [ ] **No Tips button** (item 6). The HUD's `action-tips` button, `showTipsButton` and `UIDeps.onTips` are deleted, along with `main.ts`'s `showTipsButton` call and `onTips`. `TipsBoxEvent`'s `reopen` stays (criterion 4 uses it). **no test** (deletion; typecheck catches a caller left behind).

### U4 · The HUD's corners: Undo and Reset top right, Power Sources and Goal top left (ui)
1. [ ] **Undo and Reset in the corner** (item 7). With Download log and Tips gone, the right column is Undo, then Reset, side by side with the row's 6 px gap and no other gap. `.action-log`'s `margin-left` and the `.action-tips` rules are deleted from `index.ts`'s style. The row's top edge is at the same inset as the left column's first block (16 px; 8 px at 600 px and below), and its right edge is the same inset from the screen's edge. In `index.html`, the narrow-screen `.hud-left` right inset is recomputed for two buttons (2 x 40 + 6 + 8 = 94 px), and its comment says so. The `.picker` rules go with the dropdown. **browser**: at 1287 x 1178 and at 600 px wide, Undo and Reset sit in the top-right corner, level with the top-left blocks, with nothing under or over them.
2. [ ] **"Goal"** (item 8). The targets heading reads "Goal" (Q7, Josh: "Goal (Recommended)"). Its id, its `aria-labelledby`, the list and the list-to-map link (024 B, 027 C) are unchanged. The comments in `main.ts` and `index.ts` that quote "Priests want lit" are reworded. **no test** (a text constant that nothing reads).
3. [ ] **"Power Sources"** (item 9). The load-key line leaves the HUD. A heading "Power Sources", styled like the Goal heading (`.label`), sits over the capacity readouts and the battery readout. It reads "Power Sources" on a one-feed stage too, as Josh wrote it.

   The V key still hides and shows the load numbers as 081 V4 made it (`LOAD_KEY` and `isLoadKey` in `preview.ts`, unchanged). Its hint goes in the gear (Q6, Josh: "Checkbox in the gear (Recommended)"):
   - The gear gets a **"Show load numbers (V)"** checkbox under "Show Tips/Tutorials", ticked while the numbers are on.
   - The checkbox does what V does, and V ticks and unticks it.
   - The state is shown in text (the tick and its label), so colour alone never says it.
   - It is not saved: the numbers start on with every stage, as today (V-Q5).

   `loadKeyText` is deleted if nothing reads it afterwards. **no test** (wiring; `preview.ts`'s tests are unchanged). **browser**: V and the checkbox each hide and show the numbers, and each shows the other's change.
4. [ ] **Both blocks in the top-left corner** (item 10). The left column is, from the top: "Power Sources", its readouts (and the battery's), "Goal", and its list, with nothing above them. The first heading's top and left are at the 16 px inset (8 px at 600 px and below). The column keeps its 10 px gap and its `max-width`. `hudTopInset()` reads the column as today, so the map's top inset follows it. **browser**: at 1287 x 1178 and at 600 px, on stage 01, on a stage with two power sources and on a stage with a battery, both blocks sit tight in the corner, and the Goal list does not run under Undo and Reset.

**Tests in the PR:** 2 new (`canLeave` in `logic.test.ts`, `readTipsShown` in `quality.test.ts`), 4 rewritten (`title3d.test.ts` 1, `controls.test.ts` 2, `onboarding.test.ts` 1), 3 removed (`menuStep` 1, `mapLabel` 2). 6 count against the cap of 15. A builder that wants another case asks first. No whole-city check is added. R1's case already builds stage 01 on the default city (6 x 6 seed 1).

## Files
- **R1 (renderer):** `src/render3d/title3d.ts`, `src/render3d/title3d.test.ts`, `src/render3d/titleview.ts` (comments only).
- **U1, U2, U3, U4 (ui):** `src/ui/screens.ts`, `src/ui/index.ts`, `src/ui/logic.ts`, `src/ui/logic.test.ts`, `src/ui/controls.ts`, `src/ui/controls.test.ts`, `src/ui/quality.ts`, `src/ui/quality.test.ts`, `src/ui/onboarding.ts`, `src/ui/onboarding.test.ts`, `src/ui/preview.ts` (U4: `loadKeyText` only; the V key's handling is unchanged), `src/main.ts`, `index.html` (the screens' and HUD's styles only).
- **Out of scope:** `src/core/`, `src/play/` (`exportLog` stays), `src/grid/`, `src/night/`, `src/audio/`, `puzzles/`, `tools/`, `tests/playtest/`, the itch build. No upload when this merges, unless Josh says.

## Interfaces
- **No `src/core/` types, no events, no new dependencies.** Every changed type is the ui's or the renderer's own, and the builders make them:
  - `ScreensDeps.start?: "splash" | "menu" | "exit"`;
  - `UIDeps` gains `onStageSelect`, `onQuit` and `tips?`, and loses `onPick`, `isOpen` and `onTips`;
  - `UI` loses `refreshPicker` and `showTipsButton`;
  - `canLeave` goes in `logic.ts`, and `readTipsShown`, `writeTipsShown` and `TIPS_STORAGE_KEY` in `quality.ts`;
  - `firstPlayOrder` gains `shown`;
  - U4 (Q6, "Checkbox in the gear"): `UIDeps` gains `loadNumbers?: { on: boolean; onChange(on: boolean): void }`, and the ui's existing `showLoadNumbers(on)` ticks the checkbox instead of writing the removed line, so V and the box stay in step.

## Open questions (for Josh, as cards)

Answered 1 Dec 2026 (see "Josh's answers" at the top): G1 "Not now"; Q1 to Q4, Q6 and Q7 on cards; Q5 by his own wording. Only G1 is left, kept below for when Josh wants the ticket started. Q6 and Q7 are kept as asked:

1. **G1 (asked again only when Josh wants the ticket started; "Not now" stands until then)**
   - Question: Start ticket 093 now that it also tidies the HUD: the splash moon fixed, the stages panel as the main menu, Stage Select / Quit / Show Tips/Tutorials in the gear, Undo and Reset top right, Power Sources and Goal top left?
   - Header: "093 start"
   - Options:
     - "Approve (Recommended)": the renderer fixes the splash's moon, then the ui builds the menus and the HUD on the same branch (one PR, 6 tests).
     - "Change it first": you say what to change and the architect re-cuts before anything is built.
     - "Not now": the ticket waits; nothing is built.
2. **Q6, the V key's hint**
   - Question: With "V: load numbers" replaced by the "Power Sources" heading in the HUD, where should a player learn that V hides and shows the load numbers?
   - Header: "V key hint"
   - Options:
     - "Checkbox in the gear (Recommended)": the settings gear gets "Show load numbers (V)", ticked while they show; V and the box do the same thing.
     - "V key, no hint": V still works, but nothing on screen names it.
     - "Drop the V key": the load numbers always show and can't be hidden.
3. **Q7, "Goal" or "Goals"**
   - Question: Should the HUD's heading over the lamps the priests want lit read "Goal" (your item 8) or "Goals" (your item 10)?
   - Header: "Goal word"
   - Options:
     - "Goal (Recommended)": as item 8 says, on every stage, however many lamps it lists.
     - "Goals": plural, on every stage.

### The first cards, as asked (kept for the record; answered above)

Card 1 (G1 first):

1. **G1**
   - Question: Start ticket 093: splash moon where the menu's moon stops, the stages panel as the main menu with Quit, Stage Select / Quit / Show tips in the settings gear, and no Map dropdown, Download log or Tips button?
   - Header: "093 start"
   - Options:
     - "Approve (Recommended)": the renderer moves the splash's moon, then the ui builds the menus on the same branch (one PR, 6 tests).
     - "Change it first": you say what to change and the architect re-cuts before anything is built.
     - "Not now": the ticket waits; nothing is built.
2. **Q1, how the splash holds the moon**
   - Question: For the splash screen, should it look at the sky from the main menu's own camera, so the moon sits exactly where the menu's moon stops and never moves at the fade?
   - Header: "Splash moon"
   - Options:
     - "Menu's camera (Recommended)": the splash shows the same sky as the menu, with no building, and the stars no longer drift; at the fade only the building fades in.
     - "Keep look-up, pin moon": the splash keeps its upward view and drifting stars, and the sky turns so the moon stays put through the camera's ease; more renderer work.
     - "Show me first": the renderer posts screenshots of the recommended splash before the ui work starts.
3. **Q2, which "Stage Select" goes**
   - Question: In play, is the "Stage Select" you want removed the "Map" dropdown at the top left of the HUD?
   - Header: "Item 5"
   - Options:
     - "Map dropdown (Recommended)": it goes; stages are reached from the gear's new Stage Select, and in dev any stage still opens by its ?puzzle= address.
     - "Something else": you say which element, and the architect re-cuts U2.
4. **Q3, the session log**
   - Question: With the "Download log" button gone, should the game keep any way to save the session log a cold playtest leaves?
   - Header: "Session log"
   - Options:
     - "No way to download (Recommended)": the button and its code go; the log stays inside the game for the tests, and a cold playtest leaves no file.
     - "Dev build only": the button stays in npm run dev and is gone from the itch build.

Card 2:

5. **Q4, what "Tutorials" covers**
   - Question: When "Show tips and tutorials" in the settings gear is unticked, should it hide the tips box, the guided start and the first-time "this is a breaker" callouts?
   - Header: "Tutorials"
   - Options:
     - "All three (Recommended)": unticked, nothing explains itself; ticking it again reopens the stage's tips box and the callouts come back.
     - "Tips box and guide": the first-time callouts still show once each, whatever the setting.
     - "Tips box only": the guided start and the callouts are left as they are.
6. **Q5, the checkbox's words**
   - Question: Should the settings gear's new checkbox read "Show tips and tutorials"?
   - Header: "Tips label"
   - Options:
     - "Show tips and tutorials (Recommended)": plain words, in the style of "Show frame rate" beside it.
     - "Show Tips/Tutorials": exactly as you wrote it.

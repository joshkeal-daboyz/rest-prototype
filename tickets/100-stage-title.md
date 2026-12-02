# 100 · The stage number and name at the top centre of the screen

owner: ui (one section, one PR; it includes `src/main.ts` and `index.html`, as ticket 093's ui sections did)
status: approved (G1, Josh, 2 Dec 2026, on a card: "Approve (Recommended)"); building.
branch: ticket/100-stage-title

## Josh's words (2 Dec 2026, in chat)
> "Add the map number and name to the top of the screen on center. Players are confused about where they stand in terms of their progess."

## Josh's answers (2 Dec 2026, on one card, relayed by the main session)
- **G1 (start):** "Approve (Recommended)".
- **Q2, title word:** "Stage (Recommended)".
- **What "of N" counts on the itch build, where only some stages are open:** "All series stages" (always "of 25").

## What the game has today (read 2 Dec 2026, on `main` c61431e)

- **Where a stage is chosen.** Everything goes through `open(id)` in `src/main.ts`: the stage select's Play (`playStage`), the win splash's **Next level** (`nextMap`, then `open(next.id)`), and a `?puzzle=` address in a dev build. There is no Previous in play; going back is Stage Select in the gear, then Play. `open()` calls `mountUI(uiRoot, deps)` afresh for every stage (it clears `#ui`), so anything `mountUI` draws from its deps is redrawn whenever the stage changes. Undo, Reset and Replay keep the same stage and do not remount.
- **Where the number and name live.** Each `puzzles/city/sNN-*.city.json` has `id` (`s07-the-long-way`) and `name`, which already carries the number: `"07 · The long way"`. `collectCityMaps` (`src/ui/maps.ts`) gives each a `CityMapEntry` (`key`, `id`, `name`, `locked`). `stageNumber(id)` (`src/ui/progress.ts`) gives 7 for `s07-...` and null for anything that is not a series stage (the pilots, dev puzzles, `locked/` copies by key). **The "of N" count is available:** the series is `s01` to `s25`, and the count of series entries (`stageNumber` not null), leaving out only the duplicate copies under `puzzles/city/locked/`, is 25. Nothing stores it today; this ticket derives it from the same list `stageList` and `openStages` read (`puzzles` in `main.ts`). On the itch build (the stage gate, 086) the count is every series stage, s01 to s25, whether it is open yet or not (Josh: "All series stages").
- **The top of the screen today.** `.hud-left` (Power Sources, Goal; `left: 16px`, up to 360 px wide) and `.hud-right` (Undo, Reset; `right: 16px`) sit at `top: 16px`. The top centre holds the win `.banner` ("Every target is lit, and the circuit holds.", `top: 16px`, shown only on a win), and below the HUD row the `.notices` and the win splash, each placed under the lower of the two HUD columns (`placeNotices`, `placeSplash` in `src/ui/index.ts`). At 600 px and below (`index.html`'s media query) `.hud-left` stretches from 8 px to 94 px short of the right edge, so on a phone the top row has no free centre at all.
- **Touch (ticket 099).** 099 adds no on-screen control: pinch and drag act on the canvas, and taps reach the canvas's `click`. The only way to collide with it is an element that catches the pointer over the city.
- **The map fit.** `hudTopInset()` in `main.ts` keeps the city clear of every `.hud` element; `measureBlockers` (`BLOCKER_SELECTORS` in `src/ui/blockers.ts`) keeps goal arrows and callouts off the HUD.

## What the title shows
- A series stage: **`Stage 7 of 25 · The long way`**. The number is `stageNumber(key)`, the count is every series stage in the list, s01 to s25, whether the stage gate has opened it or not (Josh: "All series stages"; only a `locked/` duplicate copy is left out, so no stage counts twice), and the name is the file's `name` with its leading `NN · ` taken off (a name without that prefix is used whole).
- Anything else (a pilot, a dev puzzle, a `locked/` copy): the file's `name` alone, no number and no "of".
- The word "Stage" matches the menu (Stage Select, the Stage dropdown). Josh said "map"; Q1 asks which word he wants. The criteria below say "Stage"; with "Map" only the word changes.

## Goal
In play, the player always sees which stage they are on and how far through the series it is, e.g. "Stage 7 of 25 · The long way", in one line at the top centre of the screen, readable over the night city. It changes when they move to another stage, and it never hides the Goal list, Undo and Reset, the win banner or a notice, and never gets in the way of tapping or dragging the city on a phone.

## Acceptance criteria (ui; one PR, 1 test case added)

1. [ ] **The words.** A pure `stageTitle(entries: readonly StageEntry[], key: string, name: string): string` in `src/ui/progress.ts` returns `Stage N of M · <name without its "NN · " prefix>` for a series stage and `name` unchanged for anything else, as *What the title shows* says. M counts every series entry in `entries`, with no progress or stage-gate input (Josh: "All series stages"); only an entry with `locked: true` is left out. **test**: 1 case in `src/ui/progress.test.ts`: `s07-the-long-way` named `"07 · The long way"` among three series entries (none won), a pilot and a locked copy of one of them gives `"Stage 7 of 3 · The long way"` (M is 3, not 1 for the one the gate would open, and not 4 with the locked copy); the pilot's key gives its name; the locked copy's key (`locked/s01-...`) gives its name alone.
2. [ ] **Drawn at the top centre.** `UIDeps` gets `title?: string`; with it, `mountUI` draws one element, `.stage-title`, horizontally centred at the top of `#ui`, on one line (a name too long for the room ends in an ellipsis, never wraps). It is text (an `h1`), not an icon, so a screen reader reads it. `main.ts`'s `open()` passes `stageTitle(puzzles, entry.key, entry.name)` (`puzzles` is the full list, not the gate's open set), using the key so a locked copy (`locked/<id>`) reads its name alone. Without `title` nothing is drawn. **no test** (DOM; criterion 6 checks it).
3. [ ] **Readable over the 3D view.** The title sits on the HUD's own panel (`var(--panel)` background, `var(--edge)` border, 8 px radius) in `var(--ink)`, at least 16 px and semibold, so it reads over a lit building as over the dark sky, at every Brightness setting (092). **no test** (look; criterion 6).
4. [ ] **It changes with the stage.** Since `open()` remounts the UI for every stage, the title is the new stage's after Next level, after Stage Select then Play, and after a `?puzzle=` address; Undo, Reset and Replay leave it as it is. It is not shown on the splash, the menu or the goodbye line (it is inside `#ui`, which those hide). **no test** (criterion 6).
5. [ ] **Nothing collides with it.**
   - **Wide screens:** the title sits in the top row between the two HUD columns, at their `top`, with at least 8 px clear of each.
   - **Narrower screens, phones included:** where it can't fit between the columns with 8 px each side, it takes its own row at the top (8 px from the top at 600 px and below, as the HUD is) and both HUD columns start 6 to 8 px below it. The builder picks the breakpoint from the widths below; one `@media` rule in `index.html` is enough.
   - **The win banner, notices and win splash** go below the title instead of over it: the banner's top is under the title's bottom (8 px gap), and `placeNotices` and `placeSplash` count the title's bottom with the two HUD columns'.
   - **The map fit and blockers:** `hudTopInset()` in `main.ts` counts `.stage-title` with `.hud`, and `BLOCKER_SELECTORS` gets `.stage-title`, so the first centring keeps the city, goal arrows and callouts clear of it.
   - **Touch (099):** the title has `pointer-events: none`, so a tap, drag or pinch that starts on it reaches the canvas as it would without it.
   **no test** (layout; criterion 6). **test**: the `BLOCKER_SELECTORS` case in `src/ui/blockers.test.ts` (line 40, which lists the selectors exactly) is rewritten to add `.stage-title`; that is a rewrite, not a new case.
6. [ ] **Josh sees it.** `npm run dev`, Play stage 01 from the menu: the top centre reads "Stage 1 of 25 · First light". Win it and press Next level: "Stage 2 of 25 · This way or that". Gear, Stage Select, pick stage 07, Play: "Stage 7 of 25 · The long way". On stage 25, a long name, at 1280, 900, 600 and 375 px wide (Chrome devtools device toolbar, Ctrl+Shift+M, for the last two): the title overlaps nothing (Goal list, Undo and Reset, the gear, the parts panel), is on one line, and on the win the banner and splash sit under it. At 375 px a one-finger drag that starts on the title moves the camera, and a tap through it on a breaker throws it (once 099 A is merged; before that, a click through it throws it). **browser**.

**Count.** 1 test case added (criterion 1), 1 rewritten (criterion 5, the selector list), 2 in all. No city is built in any test. No tests removed.

## Files
`src/ui/progress.ts`, `src/ui/progress.test.ts`, `src/ui/index.ts`, `src/ui/blockers.ts` (the selector list only), `src/ui/blockers.test.ts` (the selector-list case only), `src/main.ts` (`open()`'s `mountUI` deps and `hudTopInset()` only), `index.html` (the `.stage-title` style, the HUD's and banner's `top` in the new layout, and its media rule only).
**Must not:** `src/render3d/`, `src/play/` (ticket 099's files), `src/core/`, `src/grid/`, `puzzles/` (the names are read as they are; no file is renamed). If the builder finds it needs any of these, it stops and reports.

## Interfaces
- Nothing new in `src/core/`: no type, no event. The title is plain text from `src/ui/`, and the stage list it counts is the one `main.ts` already builds.
- In the ui's own folder: `stageTitle` (`src/ui/progress.ts`) and `UIDeps.title?: string` (`src/ui/index.ts`).
- No new dependency. No Decided GDD rule changes and none is newly enforced, so `tickets/rules-coverage.md` is unchanged.
- **Order with 099.** Independent of it: different folders except that both are checked on a phone. Either can merge first. If 099 A lands first, criterion 6's touch check is done with fingers; if not, with clicks.
- Out of scope: a progress bar or list of stages in play, a Previous button, showing which stages are won, animating the title on a change, a stage number on the win splash. Each can be a later ticket after Josh has played it.

## Open questions
One card, two questions, G1 first.

1. **Question:** Start ticket 100, which puts the stage number and name ("Stage 7 of 25 · The long way") at the top centre of the screen in play?
   **Header:** 100 start
   **Options:**
   - **Approve (Recommended)**: the ui agent builds it on `ticket/100-stage-title`, one PR with one new test and one rewritten.
   - **Change it first**: say what to change and the ticket is re-cut before any build.
   - **Not now**: the ticket stays open and nothing is built.
2. **Question:** In the stage title at the top of the screen, should the word be "Stage" (as the menu says) or "Map" (as in your request)?
   **Header:** Title word
   **Options:**
   - **Stage (Recommended)**: "Stage 7 of 25 · The long way", the same word as Stage Select and the Stage dropdown.
   - **Map**: "Map 7 of 25 · The long way"; the menu keeps saying "Stage".
   - **Number only**: "7 of 25 · The long way", with no word before the number.

# 101 · HUD panels: boxes only on controls, a coloured bolt per power source

owner: ui (one section, one PR)
status: done. Merged (PR #211, Josh, 2 Dec 2026, on a card: "Merge when green"; in chat: "ignore ci", "move forward"; GitHub Actions outage, CI never ran). Approved (G1, Josh, 2 Dec 2026, on a card: "Approve (Recommended)").
branch: ticket/101-hud-panels (cut from `ticket/100-stage-title`, which is not merged yet and touches the same HUD files; it merges after 100)

## Josh's words (2 Dec 2026, in chat, after trying ticket 100)
> "Map title looks good."
>
> "Power Sources changes:
> 1. Add a colored lightening bolt to the power source at all time in replace of the colored dot.
> 2. Remove the "LvX Power Source --".
> 3. Remove the bounding box from power sources they aren't controls
>
> Goal changes:
> Make the hit box and hover style the same as the undo and reset buttons, map to the bounding box. The edge of the bounding box should turn color. Remove the blue hover box.
>
> Settings button changes:
> Make the hit box and hover style the same as the undo and reset buttons.
>
> Inventory changes:
> Remove the bounding box"

## Josh's answers (2 Dec 2026, on one card, relayed by the main session)
- **G1 (start):** "Approve (Recommended)".
- **Q2, Goal boxes:** "A box per row (Recommended)". Criterion 4 is written to this.
- **Q3, Lv prompt:** "HUD only (Recommended)". The hover prompt over a source on the city keeps its text; `src/play/` is not touched.

## What the HUD has today (read 2 Dec 2026, on `ticket/100-stage-title` 5f66f6a)

- **Power Sources** (top left, under the "Power Sources" heading, `mountUI` in `src/ui/index.ts`). There is one `.readout.capacity` box per row, built from `capacityRows` (`src/ui/logic.ts`).
  - On a one-feed map, the one row reads `Lv4 Power source — using 3 of 4` (`capacityReadout`; `powersourceLabel` and `usingText` are in `src/core/words.ts`). It has no dot.
  - On a map with two or more feeds, each row reads `North · Lv4 Power source — using 3 of 4` with an 8 px **coloured dot** (`.readout .swatch`) in front. The dot is the feed's source colour (`SOURCE_COLOURS[slot].css`, `src/core/sources.ts`, ticket 088). **It means "this source's wires glow this colour on the city"**: slot 0 is cyan-blue `#4fd1ff`, 1 violet, 2 green, 3 orange. On a one-feed map every live wire glows slot 0's cyan, but the row draws no dot.
  - A browned-out row gets ` · Brownout` and `.capacity.brownout` (red text and a red border).
  - The battery countdown (`.readout.battery`) is a box of the same kind, under the source rows.
  - The box style is `index.html` line 32: `.readout, .targets { background: var(--panel); border: 1px solid var(--edge); border-radius: 8px; padding: 8px 12px; }`.
  - **They are not clickable today.** `#ui` has `pointer-events: none` and the readouts set nothing back, so pointer events pass through to the city. Josh's "they aren't controls" matches the code.
- **Goal** (top left, under "Goal"). It is one `ul.targets` box, the same panel style, with one `li.target` per target lamp (`tabIndex = 0`, `pointer-events: auto`, 4 px radius, no padding of its own). Hovering or focusing a row picks out its lamp on the map (024 B), Enter or a click centres it (027 C), and hovering the lamp on the city picks out the row. The picked-out row gets class `highlight`, drawn as **the blue box: `outline: 1.5px solid var(--focus)`** (`TARGETS_CSS` in `src/ui/index.ts`). Keyboard focus has its own `:focus-visible` outline (3 px, blue). The hit area is only the row's text line, not a box.
- **Undo and Reset** (top right) are `button.action` with the page's `#ui button` style (`index.html`): `var(--panel)` background, a 1 px `var(--edge)` border, 6 px radius, `6px 10px` padding. **Hover: `border-color: var(--ink-dim)`**, so the edge changes colour and nothing else does. At 600 px and below they are 40 px squares, icon only. The whole button is the hit area.
- **Settings (the gear)** is at the bottom right: `.sound-dock`, a 40 × 40 box (`#141b24` background, 0.5 px `#2a3644` border, 10 px radius) holding `button.speaker` (borderless, transparent, filling the dock). It has **no hover style at all**. Its hit area is already the whole 40 × 40 box.
- **Inventory** (the parts on hand) is at the bottom left: `.inventory`, three rows of icon and count, inside a box (`#141b24` background, 0.5 px `#2a3644` border, 10 px radius, `8px 10px` padding; `INVENTORY_CSS` in `src/ui/index.ts`). It is not a control. While its callout shows (084 I), `.focus-parts` rings it in blue.
- **The map's hover prompt over a power source** (`promptFor`, `src/play/`) also says `North · Lv4 Power source — using 2 of 4`. That is not the HUD; Q2 asks whether Josh's item 2 covers it.

## Goal
The HUD draws a box only around things the player can press. The Power Sources rows and the parts on hand are plain text and icons over the city, readable by a text shadow. Each power source row always starts with a lightning bolt in the colour its wires glow, and reads just its load, e.g. `using 3 of 4`. The Goal rows and the Settings gear look and respond like Undo and Reset: a whole box to press, whose edge changes colour on hover. The blue hover box is gone.

## Acceptance criteria (ui; one PR, 0 tests added, at most 12 rewritten)

1. [ ] **A bolt, always, in the source's colour** (Josh: "Add a colored lightening bolt to the power source at all time in replace of the colored dot.").
   - Every power source row starts with a small lightning bolt icon, 14 to 16 px: an inline SVG `BOLT_ICON_SVG` in `src/ui/logic.ts` beside `PART_ICON_SVG`, filled with `currentColor`. The bolt replaces the `.swatch` dot, and the dot and its CSS are removed.
   - The bolt's colour is the feed's source colour, the colour its wires glow, on every map: `SOURCE_COLOURS[slot % 4].css` on a multi-feed map as today, and slot 0's `#4fd1ff` on a one-feed map, which today has no dot. So `capacityRows` gives a `swatch` on every row, the one-feed row included. Josh's "at all time" means the bolt shows on one-feed maps too, and in a brownout, when the source powers nothing, and on the win.
   - It is `aria-hidden`; the row's words still name the source on a multi-feed map.
   - **test**: covered by criterion 2's rewrites, where the one-feed row now expects `swatch: "#4fd1ff"`.
2. [ ] **No "LvX Power source —"** (Josh: "Remove the "LvX Power Source --".").
   - The one-feed row reads `using 3 of 4`, or `using 2 (no limit)` with no capacity.
   - A multi-feed row keeps its name, which says which source it is: `North · using 3 of 4`.
   - ` · Brownout` stays on an over row (`using 5 of 4 · Brownout`), so brownout is never shown by colour alone.
   - `capacityReadout` and `capacityRows` in `src/ui/logic.ts` build these from `usingText` and the feed name. `powersourceLabel`, `namedPowersourceLabel` and the `src/core/words.ts` tests are not changed, because the map's labels still use them.
   - **test**: rewrite the `capacityRows` cases in `src/ui/feeds.test.ts` whose expected text has "Power source" (the three one-feed cases, "gives one row per feed ..." and "adds · Brownout ..."), and the 7 cases in `src/ui/logic.test.ts` that expect the old `Lv4 Power source — ...` text or no `swatch` on a one-feed row (re-cut 2 Dec 2026, when the builder found them).
   - `CapacityRow.swatch` is now required, so `src/ui/frame.test.ts` (line 128) gets a `swatch` in the row its helper builds. That is a helper fix only; no case changes.
   - `capacityRowsKey` (`src/ui/frame.ts`) includes `swatch`, so a change of colour redraws the row. They may be merged into fewer cases. Rewrites only, at most 5.
3. [ ] **No box on Power Sources** (Josh: "Remove the bounding box from power sources they aren't controls").
   - `.readout` (the source rows and the battery countdown, which sits under the same heading) has no background, no border, no radius and only the padding the layout needs.
   - The text gets the stage title's shadow (`.stage-title` in `index.html`) so it reads over a lit building. The **"Power Sources" and "Goal" headings** (`.label`) get the same shadow, since the boxes they sat over are gone.
   - A browned-out row keeps its red text (`var(--alarm)`) and the word Brownout. It has no red border, because there is no border.
   - The rows stay `pointer-events: none`, so the city under them takes clicks as now.
   - **no test** (CSS; criterion 8).
4. [ ] **Goal rows press like Undo and Reset** (Josh: "Make the hit box and hover style the same as the undo and reset buttons, map to the bounding box. The edge of the bounding box should turn color. Remove the blue hover box."). As Q1's recommended answer reads it:
   - Each `li.target` is its own box in the `#ui button` style: `var(--panel)` background, a 1 px `var(--edge)` border, 6 px radius, and padding like the buttons'. The whole box is the hit area, for hover, click and the list-to-map link.
   - Hover turns the border `var(--ink-dim)`, the same rule as Undo and Reset.
   - The outer `ul.targets` box goes, since its rows are now the boxes. Rows keep a 4 to 6 px gap, and the two-column layout for more than six targets (027 C) stays.
   - **The blue `.highlight` outline is removed.** A row picked out from the city (the pointer on its lamp, 024 B) gets the same `var(--ink-dim)` border as a hovered row, so the link still shows without blue.
   - The keyboard `:focus-visible` outline stays (3 px, blue), as Undo and Reset keep theirs; that is focus, not hover.
   - The rows stay `li` with `tabIndex = 0`, not `button`, so 024 B and 027 C's handlers and their tests are untouched.
   - **no test** (CSS; criterion 8).
5. [ ] **The gear presses like Undo and Reset** (Josh: "Make the hit box and hover style the same as the undo and reset buttons.").
   - `button.speaker` takes the `#ui button` look: `var(--panel)` background, a 1 px `var(--edge)` border and 6 px radius.
   - Hover turns the border `var(--ink-dim)`.
   - It stays a 40 × 40 square, the size of Undo and Reset at phone widths, and the whole square is the hit area.
   - `.sound-dock` loses its own background and border, so there is one box, not two.
   - The popover (it holds controls) keeps its box. The gear's position, its icon, the `aria-label` "Settings" and the popover's open and close rules (087) are unchanged.
   - **no test** (CSS; criterion 8).
6. [ ] **No box on the inventory** (Josh: "Inventory changes: Remove the bounding box").
   - `.inventory` has no background, no border and no radius. Its position, the icon-and-count grid and the empty rows' dimming stay.
   - The counts get the same text shadow as criterion 3, and the icons a matching `drop-shadow` filter.
   - While the 084 I callout shows, `.focus-parts` still rings the area with its blue outline (that is a callout cue, not a hover).
   - `bottomInset()` and the prompt's and splash's avoidance of the inventory (`controls.test.ts`) keep measuring the element as now.
   - **no test** (CSS; criterion 8).
7. [ ] **Nothing else moves.** The HUD columns, the stage title (ticket 100), the banner, the notices, the win splash, the map fit (`hudTopInset`, `bottomInset`) and the blockers (`BLOCKER_SELECTORS`) keep their places and rules. **no test**.
8. [ ] **Josh sees it.** `npm run dev`.
   - Stage 01 (one feed): the Power Sources row reads `using N of M` behind a cyan bolt, with no box. The Goal rows are boxes whose edge lightens on hover, with no blue box. The pointer on a goal building lightens its row's edge. The gear lightens its edge on hover like Undo and Reset. The parts on hand show with no box.
   - A two-source stage, e.g. s12 "Draw the line": two rows, each `<name> · using ...`, each behind a bolt in its wire colour (cyan, violet).
   - Brown one out: red text and "Brownout", with no box.
   - At 375 px wide (devtools device toolbar): everything reads over the city, and the gear and the Goal rows are easy to tap.
   - **browser**.

**Count.** 0 test cases added, at most 12 rewritten (criterion 2: 5 in `src/ui/feeds.test.ts`, 7 in `src/ui/logic.test.ts`). With ticket 100 merged first, this PR stays under the cap of 15. No city is built in any test. No tests removed beyond merging those rewrites.

## Files
`src/ui/logic.ts` (`capacityReadout`, `capacityRows`, `BOLT_ICON_SVG`), `src/ui/feeds.test.ts`, `src/ui/logic.test.ts` (the 7 capacity-text cases only), `src/ui/frame.ts` (`capacityRowsKey` only), `src/ui/frame.test.ts` (the helper's `CapacityRow` only), `src/ui/index.ts` (`TARGETS_CSS`, `INVENTORY_CSS`, `SOUND_CSS`'s dock and speaker rules, the capacity rows' DOM), `index.html` (the `.readout`, `.targets`, `.capacity.brownout` and `.label` rules only).
**Must not:** `src/core/` (`words.ts` keeps its labels for the map), `src/play/` (the hover prompt; see Q2), `src/render3d/`, `src/main.ts`, `puzzles/`. If the builder finds it needs any of these, it stops and reports.

## Interfaces
- Nothing new in `src/core/`. `CapacityRow.swatch` (`src/ui/logic.ts`) becomes set on every row, and its comment is reworded ("the bolt's colour").
- No new dependency. No Decided GDD rule changes. Brownout is still shown in words as well as colour.
- **Order:** after ticket 100. This branch is cut from `ticket/100-stage-title`; merge 100 into `main` first, then merge `origin/main` into this branch before its PR, so the PR shows only 101's changes.
- Out of scope: the map's hover prompt over a source (Q2), the popover's inner buttons, the parts' icons themselves, the battery's wording.

## Open questions
None open. All three were answered on one card, 2 Dec 2026 (see *Josh's answers*); the card is kept as it was asked.

1. **Question:** Start ticket 101, which removes the boxes from Power Sources and the parts, gives each source a coloured bolt, and makes the Goal rows and the gear look and hover like Undo and Reset?
   **Header:** 101 start
   **Options:**
   - **Approve (Recommended)**: the ui agent builds it on `ticket/101-hud-panels`, one PR, no new tests.
   - **Change it first**: say what to change and the ticket is re-cut before any build.
   - **Not now**: the ticket stays open and nothing is built.
2. **Question:** For the Goal list in the top-left HUD, should each goal row become its own Undo-style box, or should the whole Goal list stay one box?
   **Header:** Goal boxes
   **Options:**
   - **A box per row (Recommended)**: each row is a box you press, its edge lights on hover; the list's outer box goes.
   - **One box for the list**: the list stays one box and its edge lights while any row is hovered.
   - **Rows inside the list box**: each row gets a box and the outer list box stays too.
3. **Question:** Should "Lv4 Power source" also go from the hover prompt that appears beside the pointer over a power source on the city, or only from the HUD's Power Sources rows?
   **Header:** Lv prompt
   **Options:**
   - **HUD only (Recommended)**: only the top-left rows change; the hover prompt keeps its "Lv4 Power source" text.
   - **Prompt too**: a second section for the interaction agent drops it from the hover prompt as well.

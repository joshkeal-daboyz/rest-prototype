# 084 · First play: generic building names, the old puzzles out, a goal marker, an idle pulse, first-time labels, a guided start, teaching traps and a tips box

owner: per section (lead-architect, ui, puzzle-designer, renderer, grid-simulator, interaction; see Sections)
status: approved (G1, Josh, 28 Nov 2026, on a card: "Approve (Recommended)"). Re-cut the same day for his answers below (sections M1 to M6 added; A3 and A4 widened). Re-cut again on 28 Nov 2026: section T (the tips box, Josh's request below) and A1b (the conversion drops `guide` and `tips`, a gap D1's builder found) added; E2a and E2b widened for their tips; A5 re-cut for `tools/check.test.ts:255` (A3's review); A3's city note named `city-two-ways-round.city.md`, as built. T, A1b and the E2 and A5 changes approved (G1, Josh, 28 Nov 2026, on a card: "Approve (Recommended)"); T-1 to T-3 answered (section T). Re-cut again on 28 Nov 2026 for icons in the tips box (subsection TI: TI1 to TI4 added; T2a, E2a and E2b now wait on TI1 and write icon tokens). TI approved (G1, Josh, 28 Nov 2026, on a card: "Approve (Recommended)"). Two answers for B the same day, recorded in section B: markers never under the HUD, and the frame cost measured when Josh is back. The same day, "power source" not "feed" in player-facing text (Josh, on a card: "Power source (Recommended)"; section T's rules, and the wording of C, D1, E1, T2a and E2; T2a widened to reword D1's guide steps). Re-cut again on 28 Nov 2026: section W (the HUD's "Powersource" becomes "Power source"; Josh, on a card: "Two words (Recommended)"). Re-cut again on 28 Nov 2026 for TI3's browser check: TI2b added (the reading icons drawn at the overlay's label size, in a box as wide as the text; Josh, on a card: "Widen them (Recommended)"), TI3 gains criterion 4 and waits on TI2b, and TI3's drawer is named as built (`mountTipsBox`'s third parameter, not `UIDeps.drawTipIcon`). TI2b approved (G1, Josh, 28 Nov 2026, on a card: "Approve (Recommended)"). Re-cut on 29 Nov 2026 for section F, the placeholder, on Alice's answer relayed by Josh in his words: "She has a 5 year old msft surface 128GB. Not the pro version." F becomes F1, F2a, F2b (renderer) and F3 (ui), aimed at a Surface Go 2 class machine, with open questions F-1 to F-6; core gains `src/core/quality.ts`. F approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"); F-3, F-5 and F-6 answered on cards the same day, F-4 settled by the main session (section F's open questions); F-1 and F-2 stay open, for Alice. F1 merged (PR #163) and F2a merged (PR #164), 29 Nov 2026. F2b re-cut the same day, before its build: Josh, on a card, "Add it to F2b (Recommended)" (the static pieces stop updating their matrices every frame), and the parts F2a left unchunked are named as city-wide (F2a's review, could-improve 3). Re-cut on 29 Nov 2026 for Josh's request, in his words: "There should be a tool tip in mission 4 to let the player know that they have inventory." Section I added (ui: a first-time callout on the parts panel, due the first time the player carries a part, which is s04 in the series); open questions I-1 and I-2. I approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"); I-1 and I-2 answered the same day, on cards (section I's open questions). Re-cut on 29 Nov 2026 for Josh's request, in his words: "Each building should have a lamp icon to indicate it's drawing power. If the switch it's toggled left, the only obvious indicator is that the number says "+1" on the switch." Section L added (renderer: a bulb at every scenery building wired to the job, lit while it draws); open questions L-1 and L-2. L approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"); L-1 and L-2 answered the same day, on cards (section L's open questions).
branch: `ticket/084-first-play` holds this cut (this file, `src/core/onboarding.ts`, the `guide` field on `CityPuzzle`, and two rows of `tickets/rules-coverage.md`). One branch per pull request: `ticket/084<x>-<slug>`, from `main`.

## Josh's answers (28 Nov 2026, on cards, relayed by the main session)
- **G1:** "Approve (Recommended)".
- **Open question 1, `tb-two-clocks`:** "It goes too (Recommended)". A6 deletes it.
- **Open question 2, the 66 schematic panels:** "Remove them too". The option he picked read: "The architect adds a ticket to move those tests off them first." Sections M1 to M6 do that (one ticket, as for the rest of 084, in its own PRs).
- **Open question 4, the "why" line:** "Replace (Recommended)". E1 stands as written.
- **Open question 3, faults pulsing, was never put to him.** His earlier card answer stands: "Idle pulse (Recommended)", breakers and switches only. B's idle pulse is on breakers and switches (relays while live) and on nothing else.

## Why: a first play (Alice, relayed 28 Nov 2026)
A first-time playtester, new to this kind of game, played series v1 (probably the itch build, ticket 083). Her words, in short:
- She found the switch obvious, but not what the box saying "2 of 3" means, the box with a lightning bolt (the feed), or the +/- numbers beside controls (the load a move adds).
- "When you say, turn off the bathhouse, how do I know which one is the bathhouse?" Clicking the goal name centres the camera, but she never found that out.
- "I don't know what's clickable and what's not clickable."
- She cleared levels 1 to 3 by clicking at random, then got lost at level 6.
- She mentioned performance (the game may run slowly on her machine).

## Josh's decisions (28 Nov 2026, on cards, relayed by the main session; not G1)
1. **Symbols:** "First-time labels (Recommended)". The first time a puzzle shows a symbol (feed, load box, +/- load numbers, and the other node glyphs), a one-time callout points at it with a short plain line. No legend panel, no readout rewording. (Sections B and C.)
2. **Finding the goal:** "Marker over building (Recommended)": a floating icon and name over each goal building that pulses until lit, plus an edge-of-screen arrow when it is off screen. (Section B.) And, in his words: "I think that the names should be generic for now. Part of the problem is that the buildings don't currently look like the titles. Building 1, 2 & 3 would be less confusing." (Section A.)
3. **Clickable:** "Idle pulse (Recommended)". Breakers and switches get a soft ring or pulse before any hover. (Section B.)
5. **Tutorials:** "Both (Recommended)": step-by-step guidance for s01 to s03 (point at the control, explain, let the player try), and s04 to s10 re-laid so each has a tempting wrong move that visibly fails, with the prompt saying why (for example "Too much load: 4 of 3"). The re-lay is puzzle-designer work, run on model Fable 5.2. Josh, 26 Nov 2026: 1 to 10 "are literally just to teach you the basics". (Sections D and E.)
6. **Performance:** "Ask Alice first (Recommended)". Her answer, relayed by Josh on 29 Nov 2026: "She has a 5 year old msft surface 128GB. Not the pro version." (Section F, re-cut that day; approved, G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)".)
- **Generic names:** "All 25 series puzzles + remove the old puzzles." Every goal and prompt in s01 to s25 uses Building 1, 2, 3, numbered per puzzle. (Section A.)

## What exists (read at 24e6e2b)
- **Where a building's name shows.** Only in the HUD's "Priests want lit" list: `targetRows` in `src/ui/logic.ts` writes `placeName(id)` (the lamp id with `_` as spaces, so `bath_house` reads "bath house"). Clicking a row, or Enter on it, calls `onShow`, and `src/main.ts` calls `renderer.centreOn(id)` (ticket 027 C). The lamp's hover prompt says only "Lv1 Lamp" (`src/play/prompt.ts`), and the overlay draws no names. No series file has a name field for its buildings; the ids (`shrine`, `bath_house`, `home`) are all there is.
- **The overlay** (`src/render3d/overlay.ts`, drawn by `paintOverlay` in `cityview.ts`): one icon per component (glyph types feed, breaker, switch, fusebox, junction, battery, lamp), a break icon at each readable cut, the "x of y" labels by the feed and by rated fuse boxes, and the load preview's "+n / −n" by each breaker, switch and readable break (section V). A target lamp's icon carries a star. Nothing marks a building from above, nothing shows when a target is off screen, and nothing moves on a control before it is hovered.
- **Notices** (`noticeFor` in `src/ui/logic.ts`): "Lv3 Fuse blew: carrying 4", "Brownout: Lv6 Powersource using 9 of 6", "Battery flat", "No power at that relay". A repair without the part shows "Needs: 2 wires" only in the hover prompt.
- **The old puzzles.** `puzzles/city/` holds 43 city puzzles: the 25 series puzzles `s01` to `s25`, and 18 others: the 16 pilots (`01-first-light` to `16-behind-the-first`, each with `from`), `city-two-ways-round` (P0) and `tb-two-clocks` (TB6's trial). `src/main.ts` globs `puzzles/city/**/*.city.json`, so all 43 are in the dev Map menu; the stage select lists only `sNN` (NS). What still reads the 18:
  - **`01-first-light`**: `src/render3d/title3d.ts` (the title backdrop's building is its target; `import.meta.glob` of that one file) and `title3d.test.ts` (its one city fixture).
  - **`city-two-ways-round`** is the P0 fixture of 9 test files: `src/render3d/` `circuitdraw.test.ts`, `cityframe.test.ts`, `overlay.test.ts`, `windows.test.ts` (3 reads); `src/city/circuit/convert.test.ts`; `tools/` `analyze.test.ts`, `check.test.ts`, `fit.test.ts`. They assert on its ids, so pointing them at another puzzle would mean rewriting cases.
  - **Sweeps that read whatever is there:** `tests/playtest/ladder.ts` (`cityIds`), `tools/check.ts` (`cityPuzzlesWithBlocks`, so `npm run check` and CI's check replay), `tools/fit.test.ts` (every `puzzles/city/*.city.json` validates and replays), `src/render3d/pulsedir.test.ts`. Fewer files, fewer cases run; nothing breaks. There are no committed playtest snapshots (`tests/playtest/__snapshots__/` is not in git), so nothing goes stale there.
  - **Not dependencies:** `src/ui/maps.test.ts`, `progress.test.ts`, `win.test.ts` and `view3d.test.ts` use these ids only as strings in typed fixtures; `tb-two-clocks` is read by nothing but the sweeps.
  - **Docs:** `puzzles/SCHEMA.md`'s series paragraph says the pilots and P0 stay in the Map menu. `puzzles/series-v1.md` and the `docs/design/081-*` notes cite them as history; they stay as written.
- **The 66 schematic panels** (`puzzles/*.json`: the 64 numbered, `city-two-ways-round.json`, `lamp-row.grid.json`) are the fixtures of about 20 test files in `src/grid/`, `src/play/`, `src/core/`, `src/render3d/` and `tools/` (the analyzer's ladder case reads every `NN-*.json`). Josh's answer 2 removes them; *What reads the schematic panels* below maps every reader.

## What reads the schematic panels (read at 24e6e2b, for Josh's answer 2)
- **`puzzles/locked/` does not exist** on `main` (`git ls-tree origin/main puzzles/` has no `locked`), so no locked copy is touched.
- **Named files** (each is copied to `puzzles/fixtures/` in A3, and its readers change only the path):
  - `09-shrine-circuit`: `src/core/load.test.ts`, `check.test.ts`; `src/grid/grid.test.ts`, `battery.test.ts`, `fuseload.test.ts`; `src/play/play.test.ts`, `elapsed.test.ts`, `lastentry.test.ts`, `pan.test.ts`, `click-event.test.ts`; `src/render3d/look.test.ts`, `overlay.test.ts`, `relight3d.test.ts`; `src/ui/maps.test.ts` (an `import`); `tools/analyze.test.ts`, `check.test.ts`, `sections.test.ts`.
  - `20-battery-run`: `src/core/check.test.ts`, `src/grid/culprit.test.ts`, `fuseload.test.ts`, `tools/analyze.test.ts`. `12-which-fuse`: `src/grid/spring.test.ts`. `21-wake-the-relay`: `src/play/click-event.test.ts`. `61-charge-it-first`: `tools/check.test.ts`. `06`, `10`, `11`, `16`, `49`: `tools/analyze.test.ts`. `lamp-row.grid.json`: `src/grid/grid.test.ts`.
  - **`city-two-ways-round.json` and `.md` are the source a city puzzle still needs**: `src/city/circuit/convert.test.ts` replays the schematic note's check block on the schematic and through the P0 city file's conversion, `tools/fit.test.ts` fits the schematic and compares, and `tools/analyze.test.ts` compares P0's minimum with the schematic's. No series puzzle has a `from`, so nothing else is a source. The fit tool (`npm run fit puzzles/<schematic>.json`) keeps working on any schematic path, fixtures included.
- **Sweeps over the whole folder** (they lose their corpus): `src/core/load.test.ts` ("every puzzle file in puzzles/ validates"), `src/core/check.test.ts` ("every check block in puzzles/*.md is valid"), `src/core/words.test.ts` ("every lamp id in puzzles/ has a place kind"), `src/grid/feeds.test.ts` ("every map in puzzles/ behaves as before on one feed", which holds draft 5's rule 8 in `tickets/rules-coverage.md`), `tools/check.test.ts` ("D1 in the gate", through `puzzlesWithBlocks`), and `tools/analyze.test.ts`'s two ladder cases (`01 = 1, 02 = 2, 09 = 3`, and "every map ... has the README ladder's min clicks", which reads `puzzles/README.md`).
- **Named in a test of a doc:** `src/render3d/styleguide.test.ts` ("names each of the three maps, and each is a puzzle in puzzles/": `09`, `64`, `01` must exist as `puzzles/<id>.json`). The style guide's chapter 16 (`docs/city-style/evaluation.md`) is history from the removed tile view and stays as written.
- **Not readers:** `tests/playtest/` reads only `puzzles/city/`; `src/main.ts` globs only `puzzles/city/**`; `blownlamps.test.ts` keeps an inline copy. `tools/check.ts`'s `puzzlesWithBlocks` (the CLI's default list) and `tools/fitrun.ts`'s default `--out` (beside the schematic) read the folder at run time.
- **Docs:** `puzzles/SCHEMA.md` (its opening "A puzzle is one JSON file in `puzzles/`" and the check-block examples), `puzzles/README.md` (the 64-map ladder, which goes with them), `.claude/agents/puzzle-designer.md` (writes `puzzles/<id>.grid.json`), `CLAUDE.md` and `docs/prototype-brief.md`. The last three are the main session's (see *Main session* under M).

## Rules this ticket holds
- **No Decided rule changes**, and no rule or number of the grid or the city grammar changes, so there is no `pipeline-designer` pre-check. Nothing touches `src/grid/` or `src/play/`.
- **The Relight can't be interrupted.** No callout, guide step, tips box or marker click shows or acts during the Relight or on the win splash (C2, D2, T3 criterion 2). `tickets/rules-coverage.md` names 084 C, D2 and T3 on that row.
- **Faults hide faults.** A symbol is reported for a callout only when it is drawn, so an unreadable break, blown fuse, dead junction or dead lamp is never called out (B4). `tickets/rules-coverage.md` names 084 B on that row.
- **Josh decided "no legend panel, no readout rewording".** The "x of y" labels, the "+n" numbers, the HUD rows and the hover prompts keep their words. Section E1's "why" line is a notice, not a readout; whether it replaces the two notices' words or sits under them is Open question 4.
- **Generic names are words, not ids.** No lamp id, check block or fault changes for the names: the numbers are derived (A1), so a name cannot drift from its file.
- **Puzzles in `puzzles/locked/` are never edited.** There is no `puzzles/locked/` today; the series files are edited in place by the puzzle-designer.
- **The test cap.** At most 15 cases added or rewritten per pull request (`docs/test-policy.md`); every section below gives its count. No whole-city test is added; B's cases are on typed fixtures.
- **No new dependency.**

## How a building is numbered (A1; the architect's call, as asked)
Per puzzle, from the city file alone: the `target` lamps first, in `target` order (an absent or empty `target` means every lamp, in `nodes` order); then the `priority` lamps not yet numbered, in `priority` order; then every other file lamp, in `nodes` order. Ids that are not file lamps are skipped, so there is no gap. The hidden scenery lamps the conversion adds (081 S1) get no number and no name. So the goal is always Building 1 (and 2, 3 on a many-target puzzle), and a number only changes if the designer changes the file's `target`, `priority` or lamp order. `s06-behind-the-fuse` reads: `bath_house` Building 1, `home` Building 2, then its other lamps in file order.

## Sections, in order
| PR | Section | Owner | After | Cases |
| --- | --- | --- | --- | --- |
| 1 | A1 · Building names and the guide's check, in core | lead-architect | G1 | 2 added |
| 2 | A1b · The conversion drops `guide` and `tips` (added 28 Nov 2026) | grid-simulator | A1 merges; G1 on A1b | 1 added |
| 3 | A2 · The goal list reads "Building 1" | ui | A1 merges | 1 rewritten |
| 4 | A3 · P0 and the schematic fixtures kept outside `puzzles/city/` (widened for answer 2) | puzzle-designer | G1 | 0 |
| 5 | A4 · Renderer tests and the title off the old puzzles | renderer | A3 merges | 0 (paths only) |
| 6 | A5 · Grid-simulator tests off the old puzzles (re-cut 28 Nov 2026) | grid-simulator | A3 merges; beside A4. Edits `convert.test.ts` as A1b does: whichever merges second merges `main` first | 1 rewritten |
| 7 | A6 · The old puzzles go | puzzle-designer | A4 and A5 merge | 0 |
| 8 | B · Goal markers, edge arrows, the idle pulse and the symbol anchors | renderer | A1 and A4 merge (both edit `overlay.test.ts`: A4 its fixture path, B its cases); beside A2, A5, A6 | 4 added |
| 9 | C · First-time callouts | ui | A2 and B merge | 3 added |
| 10 | D1 · Guides for s01 to s03 | puzzle-designer | A1 and **A1b** merge (a city file with a `guide` fails conversion until A1b) | 0 |
| 11 | T1 · The tips field checked in core | lead-architect | G1 on T. Beside everything; edits `load.ts` and `load.test.ts` as M1 does (`load.test.ts`): whichever merges second merges `main` first | 1 added |
| 12 | TI1 · Icon tokens checked in core (added 28 Nov 2026) | lead-architect | G1 on TI. Beside everything | 1 added |
| 13 | TI2 · Tip icons drawn by the overlay's code | renderer | B merges; G1 on TI | 2 added |
| 14 | T2a · Tips for s01 to s03, with icon tokens | puzzle-designer | D1, A1b, T1 and **TI1** merge | 0 |
| 15 | T2b · Tips for s12, s15, s17, s18, s19 and s20 (PR #140, as it stands) | puzzle-designer | A1b and T1 merge; beside T2a | 0 |
| 16 | TI4 · Icon tokens in T2b's six boxes | puzzle-designer | T2b and TI1 merge | 0 |
| 17 | D2 · The guided start | ui | C and D1 merge | 2 added |
| 18 | T3 · The tips box | ui | D2, T1 and T2a merge | 2 added |
| 19a | TI2b · The reading icons at the label's size (added 28 Nov 2026) | renderer | TI2 merges; G1 on TI2b. Before TI3 merges | 1 rewritten |
| 19 | TI3 · Icons in the tips box | ui | T3, TI1 and TI2 merge; **TI2b** merges before TI3 does (criterion 4 lands on TI3's branch, PR #156) | 1 added |
| 20 | E1 · The "why" line on a failure | ui | C merges. May share D2's PR (8 cases together); not T3's (T3 waits on D2) | 5 rewritten, 1 added |
| 21, 22 | E2a, E2b · s04 to s07, then s08 to s10, re-laid with teaching traps, and the tips of s04, s05, s06 and s08 with icon tokens (widened 28 Nov 2026) | puzzle-designer, on model Fable 5.2 | A6, E1, T1 and **TI1** merge; E2b after Josh plays E2a | 0 |
| 23 | M1 · Core tests off the panels | lead-architect | A3 merges; beside B to E | 0 (sweeps removed) |
| 24 | M2 · Grid-simulator tests and tools off the panels | grid-simulator | A3 merges; beside B to E (may share A5's PR, 5 cases together) | 4 rewritten |
| 25 | M3 · Play tests off the panels | interaction | A3 merges; beside B to E | 0 (paths only) |
| 26 | M4 · The picker's test off the panels | ui | A3 merges; beside B to E | 0 (path only) |
| 27 | M5 · Renderer tests off the panels | renderer | A3 merges; beside B to E | 1 rewritten |
| 28 | M6 · The schematic panels go | puzzle-designer | A6 and M1 to M5 merge (may share A6's PR) | 0 |
| 29 | W · The HUD says "Power source" (added 28 Nov 2026) | lead-architect | Josh's card. Beside everything; E1 rewrites three of the same `feeds.test.ts` cases and the `logic.test.ts` brownout case, so whichever merges second merges `main` first | 25 rewritten (strings only; see W) |
| 30 | F1 · The low tier: pixels, antialias and lights, chosen for her (re-cut 29 Nov 2026). **Merged** (PR #163) | renderer | G1 on F | 2 added |
| 31 | F2a · The other instancers cull in chunks (081 F2, as cut). **Merged** (PR #164) | renderer | F1 merges; G1 on F | 1 added |
| 32 | F2b · The low tier draws the city within reach, and the still city stops updating its matrices (re-cut 29 Nov 2026) | renderer | F2a merged; F-5 answered | 2 added |
| 33 | F3 · A Graphics setting and a frame readout in the game | ui | F1 merges; F-6 answered. Beside F2a and F2b | 2 added |
| 34 | I · A callout on the parts panel (added 29 Nov 2026, Josh: "There should be a tool tip in mission 4 to let the player know that they have inventory."). **Approved** (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)") | ui | G1 on I. Beside F2b. F3 (merged, PR #166) edited `src/ui/index.ts` and `main.ts` too, so the branch starts from `main` after it | 2 added |
| 35 | L · A lamp on every building that draws power (added 29 Nov 2026, Josh: "Each building should have a lamp icon to indicate it's drawing power."). **Approved** (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)") | renderer | G1 on L (given). Beside I (no shared file); F2b (merged, PR #165) edited `cityview.ts`, so the branch starts from `main` after it | 1 added |

Thirty pull requests, 58 cases in all (20 added, 38 rewritten), none over 6 except W (25 rewritten, expected strings only; see W's count). The PR column is the build order, renumbered on 28 Nov 2026 for A1b and T, and again for TI; the section ids do not change. On s01 to s03 a new player meets, in this order: the tips box (T3), then the guide (D2) when the box closes, then C's callouts once the guide ends. M1 to M5 only change which file a test reads, so they run beside B to E and block none of them; only A6 and M6 (deletions) wait on them. A, B and the guide types are what the later sections code against, which is why A1 and B come first. The order changes the request's in one place: the old-puzzle removal is four small PRs (A3 to A6), not one, because the P0 fixture and the title read files in three owners' folders, and a PR has one owner.

---

### A1 · Building names and the guide's check, in core (lead-architect). Branch `ticket/084a1-names-core`
**Goal.** One function gives every file lamp of a puzzle its generic name, and a city puzzle's `guide` is checked when it loads, so A2, B, C and D code against both.

**Acceptance criteria.**
1. [ ] **`buildingNames(target, priority, lampIds): Map<string, string>`** in `src/core/words.ts` (still no imports), and `buildingName(n)` giving `Building ${n}`. It numbers as *How a building is numbered* says. **test**: 1 case in `words.test.ts`: a fixture with two targets listed out of node order, a priority lamp, one other lamp and a target id that is not a lamp gives exactly Building 1 and 2 (targets, in target order), 3 (priority), 4 (the other), and no entry for the stray id; an empty `target` numbers every lamp in node order.
2. [ ] **`validateCityPuzzle` checks `guide`** (`GuideStep`, `src/core/onboarding.ts`, written with this cut). Absent is fine. Present, it is an array of 1 to 12 steps; each step has exactly the keys `at`, `text`, `until`; `at` is null or a node or line id of the file; `text` is a non-empty string of at most `GUIDE_TEXT_MAX` (140) characters; `until` has exactly one key: `next: true`, `throw: <a breaker without a timer, or a switch>`, `repair: <the at of a file fault, or a rated fuse box>`, `lit: <a file lamp>` or `complete: true`. Each problem is one message, `guide step N: ...`, among the file's others. `validatePuzzle` (schematic) does not take a `guide`. **test**: 1 case in `load.test.ts`: one fixture with a valid two-step guide loads; the same fixture with a step whose `at` is unknown, whose `until` has two keys, and whose `throw` names a lamp gives exactly those three messages.

**Count.** 2 added. **Files.** `src/core/words.ts`, `src/core/load.ts`, `src/core/words.test.ts`, `src/core/load.test.ts`. **Must not:** `placeName` (kept; A2 stops using it), any other folder.

---

### A1b · The conversion drops `guide` and `tips` (grid-simulator). Branch `ticket/084a1b-convert-guide`, after A1 merges. Added 28 Nov 2026
**Why.** D1's builder found the gap A1 left (`ticket/084d1-guides`, commit c6d0596). `convertCityPuzzle` (`src/city/circuit/convert.ts`, the destructure before `const out: Puzzle`) strips `city`, `district`, `from`, `nodes`, `lines` and `faults` and spreads the rest into the plain map, so a `guide` goes through, and `validatePuzzle` refuses it: "CK15 s01-first-light: guide is only for a city puzzle". A city file with a guide then fails `npm run analyze`, `npm run check`, the fit sweep, and will not open in the game. T's `tips` is city-only too (T1 refuses it on a plain map), so both go in one PR.

**Goal.** A city puzzle with a `guide`, a `tips` box or both converts, plays and analyzes as it would without them; the plain map `src/grid/` runs never carries either.

**Acceptance criteria.**
1. [ ] **Dropped in the conversion.** The destructure also takes out `guide` and `tips`, so `CityPuzzleConverted.puzzle` has neither key. The ui reads both from the city file (`entry.city`), as A2 reads `target`. **test**: 1 case in `convert.test.ts`: P0's city file (by whatever path the file reads it at the time) with a two-step `guide` and a `tips` box added in memory converts without throwing, and the converted `puzzle` has no `guide` and no `tips` key.
2. [ ] **D1 unblocked.** On D1's branch, merged with `main` after A1b, `npm run check puzzles/city/s01-first-light.city.json` and the fit sweep pass. The builder of A1b does not touch D1's branch; the main session checks this when it merges `main` into D1. **no test**.

**Count.** 1 added. **Files.** `src/city/circuit/convert.ts` (that destructure, and its comment), `src/city/circuit/convert.test.ts`. **Must not:** `src/core/` (the types are in core with this cut), `src/grid/`, `puzzles/`, any other test.

---

### A2 · The goal list reads "Building 1" (ui). Branch `ticket/084a2-goal-names`, after A1 merges
**Goal.** The "Priests want lit" list names each target Building 1, 2, 3 in every city puzzle, and the list still centres the camera on a click or Enter.

**Acceptance criteria.**
1. [ ] **`targetRows` takes the names.** `targetRows(targets, lit, brownout, names?)` (optional, so the other cases compile unedited) writes `${names.get(id) ?? placeName(id)}: lit|dark`. `src/main.ts` builds `names` once per open with `buildingNames` from the open file (`entry.city`: its `target`, its `priority`, its lamp node ids) and passes it to `mountUI` (a new `UIDeps.names`). **test**: rewrite the existing case "reads each target as its place name..." in `logic.test.ts` to pass a names map and expect "Building 1: dark" (1 rewritten).
2. [ ] **It reads right on the city.** `npm run dev`, `s06-behind-the-fuse`: the list says "Building 1: dark"; clicking it centres the bath house. `s23-the-priests-list` lists Building 1 to N in target order. **browser**.

**Count.** 1 rewritten. **Files.** `src/ui/logic.ts` (`targetRows`), `src/ui/logic.test.ts` (that case), `src/ui/index.ts` (`UIDeps.names`, the call), `src/main.ts` (building the map). **Must not:** `src/core/`, `src/render3d/`, `src/play/`.

---

### A3 · P0 and the schematic fixtures kept outside `puzzles/city/` (puzzle-designer). Branch `ticket/084a3-p0-fixture`. **Widened 28 Nov 2026** for Josh's answer 2: it also copies the 12 schematic panels the tests still need
**Goal.** `city-two-ways-round` survives as the test fixture nine test files assert on, in a folder nothing lists as a puzzle, so the old puzzles can go without rewriting those tests.

**Acceptance criteria.**
1. [ ] **Copied, not moved:** `puzzles/fixtures/city-two-ways-round.city.json` and its note as `city-two-ways-round.city.md` (with its check block), byte for byte. (Named so because criterion 3's schematic note holds `city-two-ways-round.md`; the two notes' check blocks are identical, and the tools' `noteFor`, `x.city.json` to `x.md`, reads the schematic's. Re-cut 28 Nov 2026 to match the build and its review.) A one-paragraph `puzzles/fixtures/README.md` says: test fixtures only, never a stage or a Map menu entry, not swept by `npm run check`, the fit sweep or the playtest harness, and why P0 is here (084 A). The original in `puzzles/city/` stays until A6. **no test**: no code changes; A4 and A5 read it.
3. [ ] **The schematic fixtures, copied byte for byte** into `puzzles/fixtures/`: `06-the-spark`, `09-shrine-circuit`, `10-around-the-dead-post`, `11-the-small-fuse`, `12-which-fuse`, `16-behind-the-first`, `20-battery-run`, `21-wake-the-relay`, `49-two-cells`, `61-charge-it-first`, `city-two-ways-round` (the `.json`, and its `.md`, whose check block `convert.test.ts` replays) and `lamp-row.grid.json` with `lamp-row.md` (the street-scope map `grid.test.ts` uses and the brief names). These are the minimum the M sections' readers need (see *What reads the schematic panels*); the README says which tests read each. The originals stay until M6. **no test**.
2. [ ] **Nothing lists it.** The reviewer confirms the four sweeps (`main.ts`'s glob of `puzzles/city/**`, `cityPuzzlesWithBlocks`, the fit sweep, `cityIds`) and `puzzlesWithBlocks` (top level and `locked/` only) do not reach `puzzles/fixtures/`. **no test**.

**Count.** 0. **Files.** `puzzles/fixtures/` (new). **Must not:** `puzzles/city/`, any code.

---

### A4 · Renderer tests and the title off the old puzzles (renderer). Branch `ticket/084a4-renderer-off-pilots`, after A3 merges
**Goal.** No renderer file reads a pilot or `puzzles/city/city-two-ways-round`, and the title backdrop stands on stage 01 of the series, the first thing a player plays.

**Acceptance criteria.**
1. [ ] **P0 by its fixture path.** `circuitdraw.test.ts`, `cityframe.test.ts`, `overlay.test.ts` and `windows.test.ts` (all three reads) read `puzzles/fixtures/city-two-ways-round.city.json`. `overlay.test.ts` also reads `puzzles/fixtures/09-shrine-circuit.json` (line 20; widened 28 Nov 2026 so that B, which adds cases to the same file, has one file to rebase on, not two). Only the path changes: no `it(` line, assertion or name is edited. **test** (existing, unedited cases).
2. [ ] **The title stands on `s01-first-light`.** `title3d.ts`'s glob and its error text name `puzzles/city/s01-first-light.city.json`; `title3d.test.ts`'s fixture line reads it. **test** (existing): the composition case passes on s01's target building. If it does not (the building sits wrong for the poses), the builder stops and reports with the numbers and a screenshot; it does not retune `TITLE_VIEW` on its own judgement.
3. [ ] **The title looks right.** `npm run dev`, `?title=title` and `?title=splash`: the building on the right third, the moon in the upper half. Screenshots before and after in the reply. **browser**.

**Count.** 0 added or rewritten (path lines only). **Files.** the five test files above, `src/render3d/title3d.ts` (the glob and its text). M5 has the renderer's other panel readers. **Must not:** `TITLE_VIEW` and the poses (criterion 2's stop rule), any other folder.

---

### A5 · Grid-simulator tests off the old puzzles (grid-simulator). Branch `ticket/084a5-tools-off-pilots`, after A3 merges, beside A4
**Goal.** No grid-simulator test reads `puzzles/city/city-two-ways-round`.

**Acceptance criteria.**
1. [ ] **P0 by its fixture path** in `src/city/circuit/convert.test.ts`, `tools/analyze.test.ts`, `tools/check.test.ts` and `tools/fit.test.ts` (`P0_FILE`). Only the path changes, except criterion 3's line. If a case needs the note beside the file (`check.test.ts`, `fit.test.ts`), `noteFor` reads `puzzles/fixtures/city-two-ways-round.md`, the schematic's note, whose check block is identical to the city note's (`city-two-ways-round.city.md`, A3). **test** (existing, unedited cases).
2. [ ] **The sweeps still pass** with whatever `puzzles/city/` holds: the fit sweep in `fit.test.ts` runs unedited. **test** (existing).
3. [ ] **The no-argument list names a series file** (re-cut 28 Nov 2026, from A3's review). `tools/check.test.ts`'s case "npm run check names a city file, and with no argument it lists the city puzzles too" asserted `cityPuzzlesWithBlocks()` contains P0; with P0 in `puzzles/fixtures/`, which the sweep rightly does not read, that fails. The assertion becomes `toContain` the path of `puzzles/city/s01-first-light.city.json` (a series file with a check block in its note), and `not.toContain` the fixture's path. The rest of the case (the CLI run on P0 by its named path, `PASS city-two-ways-round`) keeps its words. **test**: 1 rewritten.

**Count.** 1 rewritten. **Files.** the four test files above. **Must not:** `tools/check.ts`, `tools/fit.ts`, `src/city/circuit/` code, `puzzles/`.

---

### A6 · The old puzzles go (puzzle-designer). Branch `ticket/084a6-old-puzzles-out`, after A4 and A5 merge
**Goal.** `puzzles/city/` holds only the series (and `tb-two-clocks` if Josh keeps it), so the dev Map menu lists only what players play.

**Acceptance criteria.**
1. [ ] **Deleted:** the 16 pilots `puzzles/city/01-*.city.json` to `16-*.city.json` with their notes, `puzzles/city/city-two-ways-round.city.json` and its note, and `tb-two-clocks.city.json` and its note (Josh: "It goes too (Recommended)"). The schematic panels go in M6. **no test**.
2. [ ] **Nothing breaks.** CI's `test` check reaches the sweeps (`fit.test.ts`, `pulsedir.test.ts`, `check.test.ts`), and they pass on the smaller folder. `grep -rn` over `src/`, `tools/` and `tests/` for each deleted id finds only string fixtures (`maps.test.ts`, `progress.test.ts`, `win.test.ts`, `view3d.test.ts`) and comments; the reply lists them. **test** (existing).
3. [ ] **The docs say it.** `puzzles/SCHEMA.md`'s series paragraph: only series puzzles are in `puzzles/city/`; the pilots, P0 and `tb-two-clocks` were removed by 084 A6 (Josh, 28 Nov 2026: "All 25 series puzzles + remove the old puzzles."), and P0 lives on as a fixture in `puzzles/fixtures/`. `puzzles/series-v1.md` and the design notes are left as history. **no test**.
4. [ ] **The Map menu.** `npm run dev`: the HUD's Map menu lists `01 · First light` to `25 · ...`, nothing else; the stage select is unchanged. **browser**.

**Count.** 0. **Files.** `puzzles/city/` (deletions only), `puzzles/SCHEMA.md` (that paragraph). **Must not:** `puzzles/fixtures/`, the series files, the schematic panels, any code. The playtest harness's comment naming the pilots is the playtester's and waits for the next release.

---

### B · Goal markers, edge arrows, the idle pulse and the symbol anchors (renderer). Branch `ticket/084b-markers-pulse`, after A1 and A4 merge
**Josh's answers (28 Nov 2026, on cards, relayed by the main session):**
- **A marker near the HUD:** "Never under the HUD (Recommended)". A marker counts as on screen only if the whole star and its name pill fit inside the free area (the canvas less the HUD insets); otherwise it is an edge arrow. Being built into B now (criterion 1's `onScreen`, criterion 2's drawing). Josh did not choose label dodging: markers are not moved aside to keep clear of each other or of other labels.
- **Frame cost (criterion 5):** "Measure when I'm back (Recommended)". B waits for Josh to take the `perf=1` numbers on `s25-the-whole-chain` himself, with the pane shown; criterion 5 is not met until he has.

**Goal.** Over each goal building floats a marker with its name that pulses until the building is lit; when the building is off screen an arrow at the screen's edge points to it. Every breaker and switch the player can throw breathes softly before it is hovered. The renderer reports where each symbol it drew stands, for C's callouts and D's guide.

**Acceptance criteria.**
1. [ ] **`goalMarkers(...)`**, pure, in `overlay.ts`: for each target lamp, its name (A1's `buildingNames`, from the converted puzzle's `target`, `priority` and file lamps, hidden ids left out), and a point `GOAL_MARKER_UP_PX` above the projected top of its building (its roof height from `buildingHeights`, at its footprint centre). On screen: `{ id, name, x, y, onScreen: true, pulse }`. Off the free area (outside the canvas less the HUD insets, or behind the camera): `onScreen: false`, the point clamped `GOAL_ARROW_INSET_PX` inside the free area's edge on the line from its centre toward the building (flipped when behind the camera), and `angle`, the arrow's direction. `pulse` is 0 to 1 on a `GOAL_PULSE_S` cycle while the building is not lit (lit = in `state.lit` and no brownout), and 1, steady, once lit and during the Relight. **test**: 2 cases on a typed fixture with a fake `project`: (a) on screen: above the roof point, pulsing while dark, steady once lit; a brownout makes it pulse again; (b) off screen to the right and behind the camera: clamped inside the right edge and the opposite edge respectively, with the angle pointing out.
2. [ ] **Drawn.** `paintOverlay` draws each marker as the target star and the name in a small dark pill; its scale and alpha follow `pulse`. An edge arrow is a chevron with the name beside it, kept inside the free area and off the HUD blockers. Constants (`GOAL_*`) are exported for Josh to tune by eye. **browser** (criterion 6).
3. [ ] **The idle pulse.** `OverlayIcon` gains `idle?: number` (0 to 1): set on a breaker without a timer, a plain or spring switch, and a relay only while current reaches it, on an `IDLE_PULSE_S` cycle; absent on the hovered icon, on every icon during the Relight, and on every other type. `paintOverlay` draws it as a soft ring (`IDLE_RING_*`). `MapOverlay` gains `focus?: string | null` (the id a callout or guide step points at, from C and D): that icon, break or marker gets a brighter, steady ring instead. **test**: 1 case in `overlay.test.ts` on a fixture with a breaker, a timed breaker, a dead relay, a live relay and a lamp: `idle` is set on the breaker and the live relay only, is absent on the hovered breaker, and absent everywhere with the Relight running.
4. [ ] **`symbols()` and `goalArrowAt(x, y)`**, a new `MapSymbols` interface in `maprender.ts`, kept separate so existing fakes compile. `symbols()` returns the `SymbolAnchor`s (`src/core/onboarding.ts`) of the last frame drawn: one per drawn icon, label, preview number, break and marker, classified by `SymbolKind`'s doc, in draw order; nothing for what was not drawn (an unreadable fault is not drawn, so it is never reported). `goalArrowAt` returns the lamp id of an edge arrow under the point, else null; `hitTest` and `placeAt` return null there, so a click on an arrow never throws or repairs what lies under it. **test**: 1 case, on criterion 3's fixture with a readable and an unreadable cut: the kinds reported are exactly the expected set, with the readable break and its `load-delta`, and nothing for the unreadable one.
5. [ ] **Cost.** With `perf=1` on `s25-the-whole-chain`, the frame time with markers and pulses is within 1 ms of `main`'s; the builder gives both, on Josh's PC, while the pane is shown. **no test**.
6. [ ] **How it looks.** `npm run dev`, `s06-behind-the-fuse` and `s23-the-priests-list`: the markers float over the goal buildings and pulse until each is lit; pan one off screen and its arrow sits at the edge pointing at it; breakers and switches breathe, the hovered one does not; nothing pulses in the Relight. **browser**.

**Count.** 4 added. **Files.** `src/render3d/overlay.ts`, `overlay.test.ts`, `cityview.ts` (drawing, `symbols`, `goalArrowAt`, the hit guard), `maprender.ts` (`MapSymbols`, `MapOverlay.focus`), `glyphs.ts` only if the chevron needs a glyph. **Must not:** `src/core/`, `src/ui/`, `src/main.ts` (C wires it), `src/grid/`, `src/play/`, `title3d.ts` (A4's).

---

### C · First-time callouts (ui). Branch `ticket/084c-first-callouts`, after A2 and B merge
**Goal.** The first time the player meets each symbol, a small bubble points at it and says what it is in one plain line, with a "Got it" button. Each shows once per player, one at a time. Clicking an edge arrow centres its building, as the goal list does.

**Acceptance criteria.**
1. [ ] **`nextCallout(anchors, seen, blocked)`**, pure, in a new `src/ui/onboarding.ts`: the first kind in `CALLOUT_ORDER` with an on-screen anchor in `anchors` and not in `seen`, with its first anchor; null when `blocked` or nothing is due. `CALLOUT_ORDER` is `goal, feed, feed-load, breaker, switch, load-delta, building, fusebox, fuse-load, blown-fuse, break, dead-lamp, junction, dead-junction, battery, relay, spring, timer`. `CALLOUT_TEXT` holds one line per kind (drafts below; Josh tunes the words). **test**: 2 cases: (a) the order, skipping seen kinds and off-screen anchors; (b) `blocked` gives null.
2. [ ] **When it shows.** `blocked` is true during the Relight, on the win splash, on the splash, title and stage select screens, while a guide runs (D2), and before the first frame's `symbols()`. Dismissed by "Got it" (focusable, Enter works) or by the player's next throw or repair; either marks the kind seen. A callout whose anchor leaves the screen hides, not seen, until it is back. The bubble never covers its anchor's 44 px hit circle (it sits beside it, by `promptPosition` with the HUD blockers to avoid), and it is in `measureBlockers` so a click on it is not a click on the map. Its text is in the DOM, so a screen reader reads it. `MapOverlay.focus` is the shown callout's id. **browser** (criterion 4); the Relight block is criterion 1's case (b).
3. [ ] **Seen, saved.** The seen kinds are saved under `rest-circuits.onboarding.v1` (`loadSeen` / `saveSeen`, bad or missing data reads as none); the stage select's clear-progress clears them too. **test**: 1 case: save, load, a corrupt value reads as empty.
4. [ ] **A first play.** Clear progress, then play s01 to s06 (`npm run dev`): each new symbol gets one callout the first time it shows, none twice; s01's first is the goal marker, then the power source. Clicking an edge arrow (`goalArrowAt`, wired in `main.ts`) centres its building. Also in the itch build (`npm run build:itch -- --build-only`, ticket 083) on s01. **browser**.

**Draft lines (Josh tunes):** every line says "power source", never "feed" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"; the kind names `feed` and `feed-load` are code and stay). goal "Building 1 is the one to light." (its name); feed "The power source. All the power starts here."; feed-load "Load now, of the most the power source can carry. Go over and everything goes dark."; breaker "A breaker. Click it to turn its line on or off."; switch "A switch. Click it to send the power down its other line."; load-delta "What clicking this would add to the load, or take off it."; building "A building on the line. Lit, it adds its load."; fusebox "A fuse box. Too much load through it and the fuse blows."; fuse-load "Load through this fuse, of the most it can take."; blown-fuse "A blown fuse. Nothing gets past it until you fit a fuse."; break "A broken cable. Click it to mend it with a wire."; dead-lamp "A dead bulb. Click it to fit a bulb."; junction "A junction. The power splits here."; dead-junction "A dead junction. It takes two wires to mend."; battery "A battery. It charges while power reaches it; click to let it out."; relay "A relay. It only moves while power reaches it."; spring "A spring switch. It falls back when its power goes."; timer "A timed breaker. Its clock opens and closes it, not you."

**Count.** 3 added. **Files.** `src/ui/onboarding.ts` and its test (new), `src/ui/index.ts` (the bubble), `src/ui/progress.ts` (clearing the key with progress), `src/main.ts` (reading `symbols()`, passing `focus`, the arrow click). **Must not:** `src/render3d/`, `src/core/`, `src/play/`.

---

### D1 · Guides for s01 to s03 (puzzle-designer). Branch `ticket/084d1-guides`, after A1 merges; merges after A1b (re-cut 28 Nov 2026: until A1b, a file with a `guide` fails conversion)
**Goal.** Each of the first three stages carries a short guide that walks a new player through its one idea: point at the control, say what it does, let them try.

**Acceptance criteria.**
1. [ ] **A `guide` in each of `s01-first-light`, `s02-this-way-or-that`, `s03-not-enough-for-all`**, 3 to 6 steps, every text naming buildings by A1's numbers ("Building 1") and no step longer than 140 characters. Each guide ends on a `complete` step (the player finishes the job themselves); no step throws or repairs anything for them. s01 teaches the goal marker, the power source and its "x of y", a breaker and its "+n"; s02 the switch; s03 the brownout and shedding. Nothing else in the files changes: the layout, the check block and the analyzer numbers are as they are. **test** (existing): the fit sweep validates each file, guide included, through A1.
**Re-cut 28 Nov 2026, after D1 merged:** player-facing text says "power source", not "feed" (Josh, on a card: "Power source (Recommended)"). D1 merged with "feed" in s01's and s03's steps; T2a criterion 3 rewords them, since T2a already edits those three files. D1 is not reopened.
2. [ ] **The notes say it.** Each note gains a *Guide* section: the steps in order and why each is there. `puzzles/SCHEMA.md`'s city section gains the `guide` field (shape as A1 checks it, the `until` kinds, "s01 to s03 only for now"). **no test**.
3. [ ] **Josh reads the steps** in the design notes before D2 ships them; his words go under *What it taught us*. **no test**.

**Count.** 0. **Files.** the three series files and notes, `puzzles/SCHEMA.md` (the `guide` lines). **Must not:** any other puzzle, any code.

---

### D2 · The guided start (ui). Branch `ticket/084d2-guided-start`, after C and D1 merge
**Goal.** On s01 to s03, until the player has won the stage once, the guide's steps show one at a time in C's bubble, pointing at their control, and each waits for the player to do the thing.

**Acceptance criteria.**
1. [ ] **`guideStep(guide, index, event | state)`**, pure, in `src/ui/onboarding.ts`: whether the current step is done. `next` by its button; `throw` by a `breaker:thrown` or `switch:thrown` of that id that is not a timer's flip or a spring's return; `repair` by `repair:completed` at that id; `lit` and `complete` read from the state, so a step already true when shown is done at once. **test**: 1 case covering the five kinds, the spring return and the timer flip not counting.
2. [ ] **When it runs.** A file with a `guide` runs it when the stage has no win in `progress`; never during the Relight or on the win splash. While it runs, C's callouts are blocked, and every kind a step points at counts as seen when the guide ends. Reset (the puzzle's) starts it again at step 1; Undo does not move it back. A "Skip guide" button ends it. A step whose `at` is off screen calls `centreOn(at)` when it starts; `MapOverlay.focus` is its `at`. **test**: 1 case: a guide marks its pointed kinds seen at the end and C's `nextCallout` is blocked while it runs.
3. [ ] **A first play.** Clear progress; play s01 to s03 following the guide, then replay s01 (no guide), then clear progress and Skip on s02. **browser**.

**Count.** 2 added. **Files.** `src/ui/onboarding.ts` and its test, `src/ui/index.ts`, `src/main.ts` (the bus events to the guide). **Must not:** `src/render3d/`, `src/core/`, `src/play/`, `puzzles/`.

---

### E1 · The "why" line on a failure (ui). Branch `ticket/084e1-why-line`, after C merges
**Goal.** When a move visibly fails, the notice says why in plain words, with the numbers, so a wrong move teaches.

**Acceptance criteria** (Josh, 28 Nov 2026, on Open question 4: "Replace (Recommended)").
**Words.** No why-line says "feed": a power source is named by its name, or "the power source" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)").
1. [ ] **Brownout:** "Too much load: 9 of 6" (one power source), "Too much load on North: 5 of 4" (each power source over its limit, by name, on a map with several), from the event's numbers, replacing today's "Brownout: ..." words in `noticeFor` and `brownoutNotices`. The HUD row's "· Brownout" is a readout and stays. **test**: rewrite the existing brownout case in `logic.test.ts` ("says brownout with the powersource level...") and the three notice cases in `feeds.test.ts` ("names the one over feed...", "gives one notice per over feed...", "uses the no-limit form..."): 4 rewritten.
2. [ ] **Fuse blow:** "Too much load for that fuse: 4 of 3", from `fuse:blown`'s `load` and `rating`, replacing "Lv3 Fuse blew: carrying 4". **test**: rewrite the existing case "names the fuse level and what it carried when a fuse blows" (1 rewritten).
3. [ ] **Short of parts:** a click on a readable fault without the parts (a `repair-refused` log entry) gives "Needs 2 wires; you have 1." **test**: 1 added.
4. [ ] **Seen in play.** `s03-not-enough-for-all` (brownout), `s08-the-small-box` (fuse blow), `s05-not-that-one` (the dead junction short of a wire). **browser**.

**Count.** 5 rewritten, 1 added: 6. **Files.** `src/ui/logic.ts`, `logic.test.ts`, `feeds.test.ts`, `src/main.ts` (the `repair-refused` notice, as the relay one is wired). **Must not:** the HUD rows, the overlay labels, the hover prompts (`src/play/prompt.ts`), `src/core/words.ts`.

---

### E2a, E2b · s04 to s10 re-laid with teaching traps (puzzle-designer, on model Fable 5.2). Branches `ticket/084e2a-relay-04-07`, then `ticket/084e2b-relay-08-10`
**Goal.** Each of s04 to s10 keeps its lesson (its row of `puzzles/series-v1.md`) and gains one tempting wrong move that visibly fails, with E1's line saying why, so a player who clicks at random learns from what happens rather than getting through by luck.

**Acceptance criteria** (each PR, for its puzzles).
1. [ ] **Re-laid in place:** the same ids and file names (so stage numbers and saved progress hold), the same lesson, on the city as the fit tool allows. Each puzzle's tempting wrong move ends in a failure E1 explains (a brownout, a fuse blow, or a repair refused for parts) or a refused relay ("No power at that relay"), visible on the city when it happens. A wrong move whose only sign is "nothing changed" does not count. **no test**.
2. [ ] **The check block holds it:** a trap named for the tempting move whose `expect` names the failure (`brownout: true`, `blown: [...]`, or `complete: false` with the refused repair), with a `recover` that still wins. `npm run check` and `npm run analyze` pass on each; the notes carry the new numbers. **test** (existing): the fit sweep replays each block.
3. [ ] **Words.** Every player-facing name in the notes' intended read and in the series table is Building N by A1's rule, and the source of power is "the power source", never "the feed" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"). The analyzer's minimum stays within 1 of today's for each puzzle unless the note says why. Later stages (s11 to s25) are not edited; the note of each re-laid puzzle says which later stage leans on it and that the lesson is unchanged. **no test**.
4. [ ] **Josh plays each** (`npm run dev`), as the puzzle loop says; his words go under *What it taught us*. E2b starts after his word on E2a. **browser**.
5. [ ] **The tips of the re-laid new-mechanic puzzles** (widened 28 Nov 2026 for section T; written here because the designer re-laying the file knows its new Building numbers, and it saves a third pass over the same files). E2a gives `s04-the-spark`, `s05-not-that-one` and `s06-behind-the-fuse` a `tips` box; E2b gives `s08-the-small-box` one; `s07`, `s09` and `s10` get none (*The new-mechanic levels*, section T). Each box follows T2's rules and carries icon tokens beside the words they name (TI; for example s04 `{break}`, s05 `{dead-junction}`, s06 `{blown-fuse}` and `{dead-lamp}`, s08 `{fuse-load}`) (criteria 1 and 2 of T2a: the mechanic in the table, Building N names, "power source" never "feed" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"), no solution and no trap). **test** (existing): the fit sweep validates each file through T1 and, once it merges, TI1 (E2a and E2b wait on TI1).

**Count.** 0 each. **Files.** `puzzles/city/s04-*` to `s07-*` (E2a), `s08-*` to `s10-*` (E2b), their notes, `puzzles/series-v1.md` (those rows). **Must not:** s01 to s03 (D1's and T2a's), s11 to s25, any code.

---

### T · The tips box (added 28 Nov 2026). Four PRs: T1 (lead-architect), T2a and T2b (puzzle-designer), T3 (ui); s04, s05, s06 and s08's boxes are written in E2a and E2b
**G1 and answers (Josh, 28 Nov 2026, on cards, relayed by the main session):**
- **G1** on section T, A1b and the re-cuts (E2a, E2b, A5): "Approve (Recommended)".
- **T-1, s09 and s10:** "Leave them out (Recommended)". No box on either; the table stands.
- **T-2, the clock while the box is open:** "Holds, always (Recommended)". T3 criterion 4 stands: at the start and when the Tips button reopens it.
- **"Power source", not "feed"** (asked because the HUD says "Powersource" while the guides and tips say "feed"): "Power source (Recommended)". Player-facing text (guide steps, tips boxes, C's callouts, E1's why-lines, TI3's icon words) says "power source", never "feed" (nor "feeds" for the thing; "two power sources" for s12). Ids, node types, the `{feed}` and `{feed-load}` tokens and the `SymbolKind` names stay as they are: they are code, not words a player reads. T2a criterion 2 carries it as a rule for every box.
- **T-3, a stage already won:** "Until won (Recommended)". T3 criterion 1 stands: the box opens at the start until the stage is won once; after that the Tips button opens it.

**Josh, 28 Nov 2026, in chat:** "I would like to add a tips box to each level explaining the new mechanics. Further more I would like to add a goal description to level 1 in addition to the description of the first puzzle mechanic. The breaker switch."
**His answers on cards, the same day:**
- When it shows: "Open at start, closable (Recommended)". It opens when the level starts, explains what is new in this level, closes with "Got it", and a Tips button reopens it.
- Which levels: "Only new-mechanic levels". Only series levels that bring in a new mechanic get a box; the rest get none.
- Fit with the section C callouts: "Keep both (Recommended)". The tips box explains the level's mechanic; the C callouts still point at each symbol the first time it appears.
- Level 1's goal: "In the tips box (Recommended)". s01's box says the goal first (the priests want certain buildings lit; get power to them), then explains the breaker.

**Goal.** When a player starts a series level that brings in a new mechanic, a box opens that says in a few plain lines what the new thing is and how it behaves; on s01 it first says what the game asks of them. "Got it" closes it, a Tips button opens it again, and nothing else on screen talks over it.

#### The new-mechanic levels (the architect's reading, from each note's *New concept* and `puzzles/series-v1.md`)
A level brings in a new mechanic when it puts into play a piece, a part, a fault, a limit or a rule of the brief's *Rules* that no earlier stage has. A reasoning move (a way to use what is already known) is not one, even where the note calls it the *New concept*: the box would be telling the player the solution. s04 to s10 are being re-laid in E2 and keep their lessons (E2 criterion 1), so the reading holds for them.

| Stage | Box | What it explains (the designer words it) |
| --- | --- | --- |
| s01 First light | **yes** (T2a) | First the goal: the priests want certain buildings lit, here Building 1; get power from the power source to it. Then the breaker: a whole wire that is dark stops at an open breaker; click it to close it and let the power on. |
| s02 This way or that | **yes** (T2a) | The switch: it sends power down one of its two lines, so lighting one line darkens the other; a switch with no power reaching it changes nothing you can see. |
| s03 Not enough for all | **yes** (T2a) | Capacity and brownout: the power source carries so much and no more ("x of y"); over it, every building flickers and none counts as lit, so something must go dark. |
| s04 The spark | **yes** (E2a) | The damaged cable: a break sparks only while power reaches it; a dark line shows nothing, broken or not; a wire mends it. |
| s05 Not that one | **yes** (E2a) | Scarce parts and the dead junction: a part spent is gone; a dead junction takes two wires. |
| s06 Behind the fuse | **yes** (E2a) | The fuse box and the dead building: a blown fuse darkens everything past it and is mended with a fuse; a dark building on a live line wants a bulb; a fault can hide behind another. |
| s07 The long way | no | A reroute: a reasoning move with s02's switch and s05's junction. |
| s08 The small box | **yes** (E2b) | The fuse rating: a fuse box carries so much for what is past it; over it the fuse blows, and the blow costs a fuse. |
| s09 Two ways round | no | The ring is a shape: s02's switch and s04's break on a loop. (T-1, Josh: "Leave them out (Recommended)".) |
| s10 Count the dark | no | A dead building draws nothing until its bulb goes in: the brief's capacity rule (only lit buildings load the power source) on s06's piece. (T-1, Josh: "Leave them out (Recommended)".) |
| s11 Leave it open | no | A break as the open point between two boxes: s04 and s08 together. |
| s12 Draw the line | **yes** (T2b) | Two power sources: each has its own limit; joined, they do not pool, and each building is carried by the nearer power source. |
| s13 Look from behind | no | Reading a fault from its far side: a reasoning move. |
| s14 Split the dark | no | A dark stretch goes to one box whole: s08 on s11's ring. |
| s15 The fuse above | **yes** (T2b) | Nested fuse boxes: a building behind two boxes has two limits over it, and room in the small one says nothing about the one above. |
| s16 Let it blow | no | The deliberate blow is a technique with s08's rule; a tip would be the solution. |
| s17 The back door | **yes** (T2b) | The relay: it moves only while power reaches it, and keeps its place when the power goes. |
| s18 Make before break | **yes** (T2b) | The spring switch: it stays thrown only while power reaches it, and falls back the moment it goes dark. |
| s19 The cell | **yes** (T2b) | The battery: it fills while a power source reaches it; let out, it lights its far side for as long as it holds; its light trips no fuse and wins nothing; Undo does not refill it. |
| s20 Turn and turn about | **yes** (T2b) | The timed breaker: a clock throws it, never you; what is dark waits for its turn. |
| s21 to s25 | no | Combinations of the above; s25's note says "No new piece". |

**Thirteen boxes:** s01, s02, s03, s04, s05, s06, s08, s12, s15, s17, s18, s19, s20.

#### How it sits with the guide (D2) and the callouts (C)
One voice at a time, in this order:
1. **The tips box** opens when the stage opens. While it is open, C's callouts are blocked, no guide step shows, the map takes no throw, repair or hover (it is in `measureBlockers`, and it is modal over the canvas), and the clock holds (T-2, Josh: "Holds, always (Recommended)").
2. **The guide** (s01 to s03 only, D2) starts when the box closes, not when the stage opens.
3. **C's callouts** follow once the guide ends (D2 already blocks them while it runs). On a stage without a guide they follow the box at once.
The box says *what* the new thing is and *why it matters*; the guide says *where* it is and lets the player try; the callouts name each symbol once. So on s01 the box gives the goal and the breaker in words, then the guide points at Building 1's marker and the breaker. T2a does not edit D1's guide steps; if a step repeats the box nearly word for word, the note says so and Josh decides.

---

#### T1 · The tips field checked in core (lead-architect). Branch `ticket/084t1-tips-core`, after G1 on T
**Goal.** A city puzzle's `tips` is checked when it loads, so T2's files and T3's box code against a checked shape.
1. [ ] **`validateCityPuzzle` checks `tips`** (`PuzzleTips`, `src/core/onboarding.ts`, written with this cut). Absent is fine. Present, it is an object with exactly the keys `title` and `lines`; `title` a non-empty string of at most `TIPS_TITLE_MAX` (40) characters; `lines` an array of 1 to `TIPS_MAX_LINES` (4) non-empty strings of at most `TIPS_LINE_MAX` (160) characters each. Each problem is one message, `tips: ...`. A plain map (`validatePuzzle`) refuses it ("tips is only for a city puzzle"), as it does `guide`. **test**: 1 case in `load.test.ts`: a fixture with a valid two-line box loads; the same fixture with an extra key, an empty title and a fifth line gives exactly those three messages.

**Count.** 1 added. **Files.** `src/core/load.ts`, `src/core/load.test.ts`. **Must not:** `words.ts`, the guide's checks, any other folder. Beside M1 (it edits `load.test.ts` too).

#### T2a · Tips for s01 to s03 (puzzle-designer). Branch `ticket/084t2a-tips-01-03`, after D1, A1b, T1 and TI1 merge (TI1 added 28 Nov 2026, so its icon tokens are checked)
**Goal.** The first three stages each open with a box that explains their one new idea, and s01's says the goal first.
1. [ ] **A `tips` box in each of `s01-first-light`, `s02-this-way-or-that` and `s03-not-enough-for-all`**, explaining the mechanic in the table above. s01's first line is the goal (the priests want certain buildings lit; here, Building 1; get power from the power source to it), and its next line or lines the breaker. Titles in the form "New: the breaker" (s01 may read "Your first job"). Each box carries icon tokens (TI) beside the words they name, at most two a line: s01 at least `{goal}`, `{feed}` and `{breaker}`; s02 `{switch}`; s03 `{feed-load}`. **test** (existing): the fit sweep validates each file, tips included, through T1, and converts it through A1b.
2. [ ] **The words** (these rules hold for every box, T2b's and E2's too): buildings by A1's numbers ("Building 1"), never a place name or a lamp id; the source of power is "the power source", never "the feed" (Josh, 28 Nov 2026, on a card: "Power source (Recommended)"; the `{feed}` token stays, it is code); plain words, no jargon the game does not show; the box explains the rule, never the winning move or the trap; no line over 160 characters. **no test**: the reviewer reads each box against the note's *The trap*.
3. [ ] **D1's guide steps say "power source"** (widened 28 Nov 2026 for Josh's "Power source (Recommended)"). D1 merged with "feed" in s01's and s03's steps (for example s01's "The box with the lightning bolt is the feed."); each such step is reworded to "power source", and s02's "Now it feeds Building 2." to a form without "feed" (for example "Now it sends power to Building 2."). No other word of a step changes, no step is added, moved or removed, and each stays within `GUIDE_TEXT_MAX` (140); the note's *Guide* section shows each changed step before and after. **test** (existing): the fit sweep validates each file through A1. **no test** for the words: the reviewer reads every step for "feed".
4. [ ] **Notes and schema.** Each note gains a *Tips* section: the box's text and why each line is there. `puzzles/SCHEMA.md`'s city section gains the `tips` field (shape as T1 checks it; "only on a stage that brings in a new mechanic"), beside D1's `guide` lines, with the icon token form `{<kind>}`, the kinds (`TIP_ICONS`) and the limit of two a line (TI). **no test**.
5. [ ] **Josh reads the words** in the notes before T3 ships them; his words go under *What it taught us*. **no test**.
6. [ ] **Nothing else changes** in the three files: layout, check block and analyzer numbers as they are, and the guide's steps beyond criterion 3. **no test**.

**Count.** 0. **Files.** the three series files and notes, `puzzles/SCHEMA.md` (the `tips` lines). **Must not:** the guides beyond criterion 3's rewording, any other puzzle, any code.

#### T2b · Tips for s12, s15, s17, s18, s19 and s20 (puzzle-designer). Branch `ticket/084t2b-tips-12-20`, after A1b and T1 merge, beside T2a
**Goal.** Each later stage that brings in a new piece opens with a box explaining it.
1. [ ] **A `tips` box in each of `s12-draw-the-line`, `s15-the-fuse-above`, `s17-the-back-door`, `s18-make-before-break`, `s19-the-cell` and `s20-turn-and-turn-about`**, explaining the mechanic in the table, under T2a criterion 2's rules ("power source", not "feed", included: Josh, 28 Nov 2026, "Power source (Recommended)"; the six boxes are being reworded for it on their own branch, PR #140). Nothing else in the files changes. **test** (existing): the fit sweep validates and converts each.
2. [ ] **Notes.** Each note gains a *Tips* section, as T2a's. **no test**.
3. [ ] **Josh reads the words** before T3 ships; his words go under *What it taught us*. **no test**.

**Count.** 0. **Files.** those six series files and notes. **Must not:** `puzzles/SCHEMA.md` (T2a's), every other puzzle, any code.

#### T3 · The tips box (ui). Branch `ticket/084t3-tips-box`, after D2, T1 and T2a merge
**Goal.** On a stage whose file has `tips`, the box opens when the stage starts, holds everything else until "Got it", hands over to the guide or the callouts, and opens again from a Tips button.
1. [ ] **`firstPlayOrder(hasTips, hasGuide, won)`**, pure, in `src/ui/onboarding.ts`: the order the stage's onboarding runs in, from `"tips"`, `"guide"`, `"callouts"`. Not yet won: tips (if any), then guide (if any), then callouts. Won: callouts only (the box starts closed and the Tips button stays; T-3, Josh: "Until won (Recommended)"). **test**: 1 case: s01's shape unwon gives tips, guide, callouts; won gives callouts; tips without a guide gives tips, callouts; neither gives callouts.
2. [ ] **`tipsBox(state, event)`**, pure, the box's open or closed state over `start`, `got-it`, `reopen`, `relight`, `win-splash`, `reset`. `start` opens it as criterion 1 says; `got-it` closes it; `reopen` opens it except during the Relight and on the win splash; `relight` closes it; `reset` (the puzzle's) leaves it as it is. **test**: 1 case over that sequence, the Relight's refusal included (*The Relight can't be interrupted*).
3. [ ] **Drawn.** A box in the DOM (the text a screen reader reads): the title, the lines, a "Got it" button focused when it opens (Enter and Escape close it). A Tips button in the HUD, only on a stage with `tips`, focusable, reopens it. While open: in `measureBlockers`, and the map takes no throw, repair or hover; C's `nextCallout` gets `blocked`; D2's guide waits and starts on close; `MapOverlay.focus` is null. **browser** (criterion 5).
4. [ ] **The clock holds while it is open** (T-2, Josh: "Holds, always (Recommended)"): `main.ts` passes `play.tick` a dt of 0 while the box is open, so a timer, a battery and the stage's time stand still. No change to `src/play/`. **browser** (criterion 5, on s20).
5. [ ] **A first play.** Clear progress; s01: the box opens with the goal and the breaker, "Got it", then the guide starts; finish it, then the callouts. Replay s01: no box at start, Tips opens it. s04 (once E2a has its box) or s12: box, then callouts. s20: the timed breaker does not flip while the box is open. Nothing opens during the Relight or on the win splash. Also in the itch build on s01. **browser**.

**Count.** 2 added. **Files.** `src/ui/onboarding.ts` and its test, `src/ui/index.ts` (the box, the Tips button), `src/main.ts` (the start, the order with the guide, the dt hold), `index.html` only if the box needs a style rule beside the existing ones. **Must not:** `src/render3d/`, `src/core/`, `src/play/`, `puzzles/`. May not share a PR with D2 or E1 (it waits on D2; E1's cases with it would be 8, under the cap, but they touch the same lines of `main.ts` for different reasons).

#### TI · Icons in the tips box (added 28 Nov 2026). Four PRs: TI1 (lead-architect), TI2 (renderer), TI3 (ui), TI4 (puzzle-designer)
**G1 (Josh, 28 Nov 2026, on a card, relayed by the main session):** "Approve (Recommended)".

**Josh, 28 Nov 2026, in chat:** "I would like to include images in the tool tips so that people can see exactly what they're talking about in the tool tips."
**His answers on cards, the same day:**
- Image kind: "The real on-screen icons (Recommended)". Drawn by the same code as the overlay (the bolt box, the breaker, "2 of 3", "+2"), so they always match what the player sees, placed inline beside the line that mentions them.
- Where: "Tips box (Recommended)". Only the tips box: not C's callouts, not D's guide steps.

**Goal.** A tips line that talks about a breaker, the feed or the "2 of 3" reading shows that very icon, drawn by the overlay's own code, right where the words mention it, so the player can match the box to the screen.

**How a line names an icon (the architect's call).** A token in the line's text, `{<kind>}`, where `<kind>` is one of `TIP_ICONS`, the overlay's own `SymbolKind`s (`src/core/onboarding.ts`, written with this cut): `"Click a breaker {breaker} to close it."`. One list serves the renderer's symbol anchors, C's callouts and the tips, so a kind cannot mean two things. A token, not an `icon` per line, because Josh asked for the icon beside the words that mention it, and a line may mention two things ("the feed {feed} and its reading {feed-load}"). `lines` stays a list of strings, so T1's shape and T2b's files stay as they are. At most `TIPS_ICONS_PER_LINE` (2) tokens a line; `TIPS_LINE_MAX` (160) is counted with the tokens taken out. The validator's `tipLineParts(line)` splits a line into words and icons, and the ui draws from that, so the loader and the box read a token the same way.

**Who draws it, by folder.** The ui owns the box; the renderer owns the drawing code (`glyphs.ts`, and the label and break drawing in `cityview.ts`'s `paintOverlay`). The renderer exposes one function, `drawTipIcon(c, kind, size)`, in a new `src/render3d/tipicon.ts`. It draws a kind centred in a `size` px square on any 2D context, through the same functions `paintOverlay` calls, which TI2 factors out so that both use them. The ui does not import `src/render3d/`: `src/main.ts` (the ui's wiring file, which already holds the renderer) passes it in (as built in TI3: the optional third parameter of `mountTipsBox`, not `UIDeps.drawTipIcon`, because `mountUI` never mounts the tips box; TI3's review agreed), and the box draws each icon onto its own small canvas. So a change to how the overlay draws a breaker changes the tips box too, and each folder keeps to its owner.

**Each kind's look** (one fixed look each, the one a player usually meets first). `feed`: live. `breaker`: open, live. `timer`: a breaker with its ring at a fixed hand. `switch`: live, output 0. `relay`: live. `spring`: live. `fusebox`: live, whole. `blown-fuse`: broken. `junction`: whole. `dead-junction`: broken. `battery`: half charge. `building`: a lamp, lit. `dead-lamp`: a lamp with its fault mark. `goal`: B's goal marker star (no name pill). `break`: the red X, its sparks frozen. `feed-load` and `fuse-load`: "2 of 3" in the label's font and halo. `load-delta`: "+2" in the same font and halo.

**The work on the text.** T2b's six boxes are open as PR #140 (unmerged) and stay as they are: #140 is reviewed on its words, and a token in it would pass T1 unchecked and show as raw text until TI3 ships. TI4 adds the tokens to those six once #140 and TI1 merge. T2a (s01 to s03) and the E2 boxes (s04, s05, s06, s08) are not written yet, so they write tokens from the start, and they now wait on TI1 so their tokens are checked.

#### TI1 · Icon tokens checked in core (lead-architect). Branch `ticket/084ti1-tip-icons-core`, after G1 on TI
1. [ ] **`checkTips` reads the tokens.** In each line, every `{` opens a token `{<kind>}` with `<kind>` in `TIP_ICONS`, and it closes on the same line; anything else gives `tips: line N: "{...}" is not an icon`. More than `TIPS_ICONS_PER_LINE` tokens gives `tips: line N: at most 2 icons`. The length check counts the line without its tokens. **`tipLineParts(line): TipLinePart[]`** is exported from `src/core/load.ts`: the line split in order into `{ text }` and `{ icon }` parts, no empty text parts. **test**: 1 case in `load.test.ts`: `tipLineParts` splits a line with two tokens into five parts in order; a fixture whose lines hold an unknown kind, three tokens, and 158 characters of text plus a token (which passes) gives exactly the first two messages.

**Count.** 1 added. **Files.** `src/core/load.ts`, `src/core/load.test.ts`. **Must not:** the types in `onboarding.ts` (this cut's), any other folder.

#### TI2 · Tip icons drawn by the overlay's code (renderer). Branch `ticket/084ti2-tip-icons-draw`, after B merges
1. [ ] **`drawTipIcon(c: GlyphContext, kind: TipIcon, size: number): void`** in a new `src/render3d/tipicon.ts`. It draws the kind's look (the list above) centred at `(size / 2, size / 2)`, sets and restores its own styles, and keeps what it draws inside the square. **test**: 1 case with a recording fake context: every kind in `TIP_ICONS` draws at least one stroke or fill and nothing outside the square; `feed-load` writes "2 of 3" and `load-delta` "+2".
2. [ ] **The same code as the overlay.** The label drawing in `paintOverlay` (the halo, then the text, then the clock glyph if any) becomes `drawOverlayLabel` in `glyphs.ts`, and the break icon (the red X and its sparks) `drawBreakIcon`. `paintOverlay` and `drawTipIcon` both call them, and node kinds go through `drawNodeGlyph` with the overlay's `GlyphSpec`. The overlay looks the same as before. **test**: 1 case: with a recording fake, `drawTipIcon(c, "breaker", 30)` makes the same calls, in order, as `drawNodeGlyph` with the open, live breaker spec at the square's centre, and the same holds for `drawOverlayLabel` and `feed-load`. **browser**: the overlay on `s06-behind-the-fuse` before and after, screenshots in the reply.

**Count.** 2 added. **Files.** `src/render3d/tipicon.ts` and its test (new), `glyphs.ts` (`drawOverlayLabel`, `drawBreakIcon`), `cityview.ts` (`paintOverlay` calls them), `overlay.ts` only if B's goal star needs to be shared. **Must not:** `src/ui/`, `src/main.ts`, `src/core/`, the existing overlay tests' cases.

#### TI2b · The reading icons at the label's size (renderer). Branch `ticket/084ti2b-tip-reading-width`, after TI2 merges; before TI3 merges. Added 28 Nov 2026
**Why.** TI3's browser check (s03, pixel ratio 1.5, PR #156): `drawTipIcon` shrinks `feed-load`, `fuse-load` ("2 of 3") and `load-delta` ("+2") to fit the square, so in TI3's 22 px canvas the reading is a few pixels high and cannot be read. The glyph kinds (goal, power source, breaker) are fine. **Josh, 28 Nov 2026, on a card:** "Widen them (Recommended)" (the option: "The architect adds a small renderer section: the reading icons are drawn at the overlay's label size in a box as wide as the text. TI3 then uses that width. TI3 waits for it.").

1. [ ] **`tipIconWidth(c: GlyphContext, kind: TipIcon, size: number): number`** in `src/render3d/tipicon.ts`. For a reading kind (`feed-load`, `fuse-load`, `load-delta`) it is the text's width in the overlay's label font (`FONT`, measured on `c`) plus its halo, rounded up to a whole px, and never less than `size`; for every other kind it is `size`. **`drawTipIcon`** keeps its signature and draws a reading kind at the overlay's label size, unscaled, centred in that `tipIconWidth × size` box (it shrinks only if `size` is below the label's own height with its halo); the glyph kinds draw as before. **test**: TI2's first case rewritten (1 rewritten, 0 added): at `size` 22, every kind draws inside its `tipIconWidth × 22` box; the glyph kinds' width is 22; `feed-load` and `load-delta` write "2 of 3" and "+2" with no scale below 1 in effect, and their width is more than 22 with the fake's measured text. TI2's second case passes unchanged.
2. [ ] **The overlay is untouched.** `paintOverlay` and `drawOverlayLabel` do not change. **no test** (the existing overlay tests stand).

**Count.** 1 rewritten. **Files.** `src/render3d/tipicon.ts` and `tipicon.test.ts`. **Must not:** `glyphs.ts`, `cityview.ts`, `src/ui/`, `src/main.ts`, `src/core/`, TI2's second case.

#### TI3 · Icons in the tips box (ui). Branch `ticket/084ti3-tip-icons-box`, after T3, TI1 and TI2 merge
1. [ ] **The icons drawn inline.** The box builds each line from `tipLineParts`: words as text, each icon as a `<canvas>` of `TIP_ICON_PX` (exported, about 22) CSS px, at the device's pixel ratio (2 at most, as the overlay does), sitting on the text's baseline, drawn once through the drawer passed as `mountTipsBox`'s optional third parameter (re-cut 28 Nov 2026 to match the build: `mountUI` never mounts the tips box, so `UIDeps` was the wrong home; TI3's review agreed). `src/main.ts` passes the renderer's `drawTipIcon` there. Without it, an icon shows as its word. **browser** (criterion 3).
2. [ ] **Read aloud.** Each icon canvas has `role="img"` and an `aria-label` from `TIP_ICON_WORDS` (a pure map in `src/ui/onboarding.ts`, one plain word or two per kind, e.g. `feed-load` "power source reading", never "feed" (T's rules)), so a screen reader reads the line whole. **test**: 1 case: `tipLineView(line)` (pure, in `src/ui/onboarding.ts`) gives, for a line with two tokens, the text and icon parts in order, each icon with its word; every kind in `TIP_ICONS` has a word.
3. [ ] **Seen.** `npm run dev`, s12 to s20 once TI4 has merged (and s01 once T2a has): each icon in the box matches its symbol on screen, sharp on a high-DPI screen, beside its words, with nothing clipped at the box's width. Callouts and guide steps show no icons. **browser**.
4. [ ] **The readings as wide as their text** (added 28 Nov 2026, after TI2b; lands on this branch, PR #156, once TI2b merges). Each icon canvas is `tipIconWidth(c, kind, TIP_ICON_PX)` CSS px wide (TI2b; passed by `src/main.ts` as `mountTipsBox`'s optional fourth parameter, beside the drawer) and `TIP_ICON_PX` high, at the device's pixel ratio as before; without the width function it stays `TIP_ICON_PX` square. **browser**: `npm run dev`, s03 at pixel ratio 1.5 (the finding's setup): the `{feed-load}` icon reads "2 of 3" at the same size as the label on the map, on the text's baseline, nothing clipped; s12 once TI4 merges, the same. No case added or rewritten.

**Count.** 1 added (criterion 4 adds none). **Files.** `src/ui/onboarding.ts` and its test (the box's lines, `mountTipsBox`'s drawer and width parameters), `src/main.ts` (passing both functions). `src/ui/index.ts` is not needed (re-cut 28 Nov 2026). **Must not:** `src/render3d/`, `src/core/`, `puzzles/`, C's callouts and D2's guide bubble.

#### TI4 · Icon tokens in s12, s15, s17, s18, s19 and s20 (puzzle-designer). Branch `ticket/084ti4-tip-icons-12-20`, after T2b (PR #140) and TI1 merge
1. [ ] **Tokens in the six boxes** T2b wrote, beside the words each one names (for example s12 `{feed}` and `{feed-load}`, s15 `{fusebox}` and `{fuse-load}`, s17 `{relay}`, s18 `{spring}`, s19 `{battery}`, s20 `{timer}`), at most two a line. No other word changes, unless a line must be reworded to put an icon beside its mention; the note's *Tips* section then shows the line before and after. **test** (existing): the fit sweep validates each file through TI1.
2. [ ] **Josh reads the changed lines** if any were reworded; his words go under *What it taught us*. **no test**.

**Count.** 0. **Files.** those six series files and notes. **Must not:** every other puzzle, `puzzles/SCHEMA.md` (T2a's), any code.

**T2a and E2 write tokens from the start** (criterion changes below). `puzzles/SCHEMA.md`'s `tips` lines (T2a's) also give the token form and the kinds.

---

### M · Off the schematic panels, then the panels go (Josh, 28 Nov 2026: "Remove them too"). Six PRs: M1 to M5 side by side after A3, then M6
Each of M1 to M5 changes only which file its tests read (A3's `puzzles/fixtures/` copies) and removes the sweeps that only existed for the 66-map corpus. Removed tests do not count against the cap. None of them touches `overlay.ts`, `overlay.test.ts`, `cityview.ts`, `src/ui/index.ts`, `logic.ts` or `main.ts`, so none blocks B to E.

#### M1 · Core tests off the panels (lead-architect). Branch `ticket/084m1-core-fixtures`, after A3 merges
1. [ ] `load.test.ts` and `check.test.ts` read `09-shrine-circuit` and `20-battery-run` from `puzzles/fixtures/`. Path lines only. **test** (existing).
2. [ ] **Removed:** `load.test.ts`'s "every puzzle file in puzzles/ validates" (each fixture is validated by the test that loads it), `check.test.ts`'s "every check block in puzzles/*.md is valid" (the city notes' blocks are replayed by the fit sweep), and `words.test.ts`'s "every lamp id in puzzles/ has a place kind" (`placeKind` drew the removed 2D map's footprints and has no caller outside its test). The reply lists the cases removed. **no test**.
3. [ ] `src/core/check.ts`'s doc comment says a note is `puzzles/city/<id>.md` (or a fixture's). **no test**.

**Count.** 0 added or rewritten. **Files.** `src/core/load.test.ts`, `check.test.ts`, `words.test.ts`, `check.ts` (comment only). **Must not:** `load.ts`, `words.ts` (A1's), any other folder.

#### M2 · Grid-simulator tests and tools off the panels (grid-simulator). Branch `ticket/084m2-grid-fixtures`, after A3 merges; may share A5's PR (5 cases together)
1. [ ] **Paths:** `src/grid/grid.test.ts` (`PUZZLES` and `lamp-row.grid.json`), `battery.test.ts`, `culprit.test.ts`, `fuseload.test.ts`, `spring.test.ts`; `src/city/circuit/convert.test.ts` (`city-two-ways-round.json` and `.md`); `tools/analyze.test.ts` (`load`), `check.test.ts` (`load`, the shrine copy), `fit.test.ts` (the schematic), `sections.test.ts`, all to `puzzles/fixtures/`. **test** (existing).
2. [ ] **Rule 8 kept on the fixtures.** `feeds.test.ts`'s "every map ... behaves as before on one feed" sweeps the schematic files in `puzzles/fixtures/` (skipping `.city.json`), and its "finds the maps" floor becomes at least 10. **test**: 1 rewritten.
3. [ ] **The Undo equivalence on kept shapes.** `analyze.test.ts`'s D2 table (`07`, `11`, `13`, `14`) becomes `11-the-small-fuse` (a fuse), `16-behind-the-first` (a hidden fault) and `city-two-ways-round` (the ring), all fixtures. **test**: 3 rewritten.
4. [ ] **Removed:** `analyze.test.ts`'s two ladder cases (`01 = 1, 02 = 2, 09 = 3` and the README ladder), and `tools/check.test.ts`'s "D1 in the gate" describe (it sweeps `puzzles/` top level, empty after M6; the city notes are replayed by the fit sweep). **no test**.
5. [ ] **The tools.** `tools/check.ts` keeps `puzzlesWithBlocks` (an empty list is fine); `tools/fitrun.ts`'s default `--out` becomes `puzzles/city/` (no longer beside the schematic, so a fixture input never writes into `puzzles/fixtures/city/`); the usage lines of `analyze.ts`, `fitrun.ts` and `check.ts` name `puzzles/city/<id>.city.json`. **no test**.

**Count.** 4 rewritten (5 with A5's 1, if they share a PR). **Files.** the test files in criterion 1, `feeds.test.ts`, `tools/check.ts`, `tools/fitrun.ts`, `tools/analyze.ts` (usage lines). **Must not:** `src/grid/` code, `src/city/circuit/` code, `puzzles/`.

#### M3 · Play tests off the panels (interaction). Branch `ticket/084m3-play-fixtures`, after A3 merges
1. [ ] `src/play/play.test.ts`, `elapsed.test.ts`, `lastentry.test.ts`, `pan.test.ts` and `click-event.test.ts` read `09-shrine-circuit` and `21-wake-the-relay` from `puzzles/fixtures/`. Path lines only. **test** (existing).

**Count.** 0. **Files.** those five test files. **Must not:** `src/play/` code.

#### M4 · The picker's test off the panels (ui). Branch `ticket/084m4-ui-fixtures`, after A3 merges
1. [ ] `src/ui/maps.test.ts` imports `../../puzzles/fixtures/09-shrine-circuit.json`. The glob key it is filed under (`"../puzzles/09-shrine-circuit.json"`) is a string in the fixture and stays, since the case proves a schematic path is not listed. **test** (existing).

**Count.** 0. **Files.** `src/ui/maps.test.ts`. **Must not:** anything else (A2, C, D2 and E1 are the ui's other PRs).

#### M5 · Renderer tests off the panels (renderer). Branch `ticket/084m5-render-fixtures`, after A3 merges, beside B
1. [ ] `src/render3d/look.test.ts` and `relight3d.test.ts` read `puzzles/fixtures/09-shrine-circuit.json`. (`overlay.test.ts`'s read is A4's.) **test** (existing).
2. [ ] **The style guide's chapter 16 case** keeps its check that the chapter names the three maps, and drops the line that each is `puzzles/<id>.json` (that view was removed in 081, and the chapter is history). **test**: 1 rewritten.

**Count.** 1 rewritten. **Files.** `look.test.ts`, `relight3d.test.ts`, `styleguide.test.ts`. **Must not:** `overlay.test.ts` (A4's, then B's), `docs/city-style/`, any code.

#### M6 · The schematic panels go (puzzle-designer). Branch `ticket/084m6-panels-out`, after A6 and M1 to M5 merge; may share A6's PR
1. [ ] **Deleted:** every `puzzles/*.json` and `puzzles/*.grid.json` (the 64 numbered, `city-two-ways-round.json`, `lamp-row.grid.json`), their notes `puzzles/<id>.md`, and `puzzles/README.md` (the ladder). **Kept:** `puzzles/SCHEMA.md`, `puzzles/series-v1.md` (history), `puzzles/city/`, `puzzles/fixtures/`. **no test**.
2. [ ] **Nothing breaks.** CI's `test` check passes; a grep over `src/`, `tools/` and `tests/` for each deleted id finds only `puzzles/fixtures/` paths, string fixtures and comments, listed in the reply. **test** (existing).
3. [ ] **SCHEMA.md** opens: the schema is the plain map `src/grid/` plays; the files are city puzzles in `puzzles/city/` (*City puzzles*), and schematic files remain only as test fixtures in `puzzles/fixtures/` (084 M6; Josh, 28 Nov 2026: "Remove them too"). The check-block examples name `puzzles/city/<id>.city.json`. Nothing else in it changes. **no test**.

**Count.** 0. **Files.** `puzzles/` top level (deletions), `puzzles/SCHEMA.md`. **Must not:** `puzzles/city/`, `puzzles/fixtures/`, any code.

#### Main session: lines to change in `CLAUDE.md`, `docs/prototype-brief.md` and `.claude/agents/puzzle-designer.md` (with M6, not by an agent)
- `CLAUDE.md` line 3: "City puzzles live in `puzzles/city/`; the schematic panels in `puzzles/` stay as their source until they are fitted onto the city, with their schema in [puzzles/SCHEMA.md](puzzles/SCHEMA.md)." becomes "City puzzles live in `puzzles/city/`, with their schema in [puzzles/SCHEMA.md](puzzles/SCHEMA.md); the schematic panels were removed in ticket 084 (Josh, 28 Nov 2026: "Remove them too"), and the few the tests read are fixtures in `puzzles/fixtures/`."
- `CLAUDE.md` line 49 (the loop for a puzzle): "It writes `puzzles/<id>.grid.json` and `puzzles/<id>.md` ... and runs `npm run analyze puzzles/<id>.grid.json`." becomes "It writes `puzzles/city/<id>.city.json` and `puzzles/city/<id>.md` ... and runs `npm run analyze puzzles/city/<id>.city.json`."
- `CLAUDE.md` line 51: "copy the file to `puzzles/locked/`" becomes "copy the file to `puzzles/city/locked/`" (where the Map menu reads locked copies, `src/ui/maps.ts`). Line 9's rule ("Puzzles in `puzzles/locked/` are never edited") reads `puzzles/city/locked/` to match; the hook's path is the main session's to check.
- `docs/prototype-brief.md` line 88: the `puzzles/` row "Map files and their design notes" becomes "City puzzles (`puzzles/city/`) and their design notes; test fixtures (`puzzles/fixtures/`)"; line 89's `puzzles/locked/` becomes `puzzles/city/locked/`.
- `docs/prototype-brief.md` line 97: "`puzzles/lamp-row.grid.json`" becomes "`puzzles/fixtures/lamp-row.grid.json`".
- `docs/prototype-brief.md` lines 101 and 103 ("The eight maps load, pass the analyzer..."; "the analyzer runs over every map in CI"): the eight schematic maps are gone. Proposed: "The series puzzles load, pass the analyzer and can each be played to the Relight" and "the fit sweep replays every city puzzle in CI". These are the brief's *Done when*, so the wording is Josh's to confirm; none is a GDD rule.
- `.claude/agents/puzzle-designer.md` lines 3, 12, 23 and 30: `puzzles/<id>.json`, `.grid.json` and `npm run analyze puzzles/<id>.grid.json` become the `puzzles/city/` forms, and line 12's example `puzzles/09-shrine-circuit.json` becomes `puzzles/city/s01-first-light.city.json`.

---

### W · The HUD says "Power source" (lead-architect). Branch `ticket/084w-hud-power-source`, from `main`
Josh, 28 Nov 2026, on a card: "Two words (Recommended)", asked whether the HUD's one-word "Powersource" should become two words to match his "Power source (Recommended)" ruling for player-facing text.

**Goal.** Every level label and HUD row reads "Power source", two words: "Lv8 Powersource — using 4 of 8" becomes "Lv8 Power source — using 4 of 8", and "North · Lv4 Powersource" becomes "North · Lv4 Power source", in the HUD rows, the brownout notices and the hover text alike, since all of them ask `src/core/words.ts`.

1. [ ] **`THING_NAMES.powersource` is "Power source".** The key `powersource` and every function name (`powersourceLabel`, `namedPowersourceLabel`, `onPowersourceText`, `powersourceName`) are code and stay. Doc comments that spell the visible string (`words.ts`, `src/ui/logic.ts`) say "Power source". **test** (existing, rewritten): the expectations that assert the visible string.
2. [ ] **Nothing else spells it.** A grep of `src/`, `tools/` and `tests/` for `Powersource` finds only function names and test titles. **no test**.
3. [ ] **Seen.** `npm run dev`, `s01-first-light`: the HUD row reads "Lv… Power source — using … of …"; a multi-feed stage's rows read "<name> · Lv… Power source". **browser**.

**Count.** 25 cases rewritten, expected strings only: `src/core/words.test.ts` 7, `src/play/prompt.multifeed.test.ts` 2, `src/ui/feeds.test.ts` 9, `src/ui/logic.test.ts` 7. No case is added, no `it(` line, title or assertion's shape changes. `src/ui/frame.test.ts`'s `capacityRowsKey` case compares a literal with itself and is left alone. This is over the 15 cap (`docs/test-policy.md` rule 0), and a rename cannot be split: every case that asserts the string fails until it changes, in the same PR. See open question W-1.

**Files.** `src/core/words.ts`, `src/core/words.test.ts`, and, for expectation lines only (the string is core's, so the owners' tests must move with it in the one PR): `src/ui/logic.ts` (doc comments), `src/ui/logic.test.ts`, `src/ui/feeds.test.ts`, `src/play/prompt.multifeed.test.ts`. **Must not:** any code outside `words.ts`, any test title, `puzzles/`.

---

### F · Performance on Alice's machine (re-cut 29 Nov 2026). Four PRs: F1 and F2a, F2b (renderer), F3 (ui); two measurements by the main session, M3a and M3b. **Approved** (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)")
Josh, 28 Nov 2026: "Ask Alice first (Recommended)". Her answer, relayed by Josh on 29 Nov 2026, in his words: **"She has a 5 year old msft surface 128GB. Not the pro version."** Still unknown, and not assumed below: her browser, which stages were slow, whether it is slow all the time or only when the camera moves, and her window size (open questions F-1 and F-2). F1 needs none of them.

**The device the cut assumes (the architect's reading).** A **Surface Go 2** (2020), 128 GB: the 8 GB model, with a Pentium Gold 4425Y or Core m3-8100Y, **Intel UHD Graphics 615**, and a 10.5" 1920 x 1280 screen at 150 % (device pixel ratio 1.5, about 1280 x 853 CSS px, nearer 1280 x 720 inside a maximised browser). Why: five years old is 2020 or 2021; "not the pro version" names the Surface whose familiar sibling is the Pro, which is the Go tablet; and 128 GB is the Go 2's usual model. The Go 3 (2021: Pentium 6500Y or i3-10100Y, the same UHD 615 and screen) is the same class and gets the same tier. The Surface Laptop Go (2020: i5-1035G1, "Intel UHD Graphics", 12.4" 1536 x 1024, ratio 1.25 to 1.5) is a step faster and is covered too. The cut aims at the slowest of the three: two cores at 1.7 GHz and 24 execution units of graphics sharing the system's memory.
- **What follows from that.** A Go 2 ships with Windows in S mode, which runs Edge only unless she switched out of it, so Edge is likely (F-1 asks). Chromium reports `navigator.deviceMemory` as at most 8, so her 8 GB machine reads 8 and a memory check alone would not catch her. The **GPU renderer string** does: Edge and Chrome give "ANGLE (Intel, Intel(R) UHD Graphics 615 ... Direct3D11 ...)".

**What her machine is asked to draw (081 F's numbers, `docs/design/081-F-measurements.md`).** At the puzzle's opening view on Josh's PC (P0, pane emulated at 1287 x 1178) the city draws about **1,845 draw calls, 7.6 M triangles and 16 programs**, on a 1930 x 1767 canvas at ratio 1.5 with antialias, lit by up to **32 point lights** (081 L2). The CPU median is 9.4 ms and the frame sits at the 60 Hz vsync. On Josh's PC the frame is bound by draw calls, not pixels (M1: 2.5 times the pixels added 0.7 ms). On a 2-core 1.7 GHz Pentium the same calls cost roughly three to four times the CPU, about 30 to 40 ms. 7.6 M triangles a frame is far past what UHD 615 draws at 30 fps. At ratio 1.5 with antialias, every pixel also loops over 32 lights. So every cost is over for her class: the calls and triangles (F2a, F2b), and the pixels and lights (F1). This is the architect's estimate; F-3 sets the bar from it.

**What exists to build on.**
- `perf=1` (dev only) logs, 300 frames after the models load and again after the Relight: draw calls, triangles, programs, the CPU median (draw call to render end), the whole-frame median (between draws, so GPU waits and the overlay count), the canvas size and pixel ratio, and calls and triangles per family (081 F0).
- Dev switches: `dpr=N` renders at ratio N; `fx=0` turns the effects off; `lights=N` fills the street-light pool.
- Shadows are already off in both light modes (`lighting.ts`). There is no post-processing.
- Antialias is `true` in `glForCanvas` (`title3d.ts`), fixed when the context is made. The pixel ratio is `min(devicePixelRatio, 2)` (`renderer.ts`, `title3d.ts`), and the overlay draws at the same ratio.
- Building pieces are instanced in 60 m chunks (081 F1a), so they cull by chunk. The street tiles, dressing, furniture and traffic, interior and circuit instancers are one per key for the whole city, so they never cull. 081 F2 was cut to fix that but not built, because M2 met the bar on Josh's PC.

**How Josh measures for her machine on his PC (the protocol for M3a and M3b).** The pane has no CPU throttling and his PC has no UHD 615, so the measurement is of the counts that do not depend on the machine, with his PC's time as a ceiling:
- the pane emulated to her browser's inside, **1280 x 720**; `quality=low`, and for comparison `quality=high&dpr=1.5` (her ratio);
- `perf=1` before power and after the Relight, on **`s06-behind-the-fuse`** (where she got lost) and **`city-two-ways-round`** (P0, so the rows continue 081's note); a fresh load per run, the pane in view, two loads each;
- the rows: draw calls, triangles, programs, canvas pixels, point lights, CPU median and whole frame, added to `docs/design/081-F-measurements.md` under a new "084 F" heading;
- no integrated-graphics run: Josh's PC has only an NVIDIA GeForce RTX 3080 (F-4, settled 29 Nov 2026 by the main session);
- the true check is hers: F3's frame readout in the itch build, read by Alice (F-2).

**The bar for the low tier (F-3; the architect's starting point, Josh may move it).** At the opening view of s06 and of P0, 1280 x 720, `quality=low`, before power and after the Relight:
- the canvas at most 1280 x 720 px (ratio 1, no antialias), and at most **8** point lights;
- at most **800** draw calls and at most **3.0 M** triangles;
- no program compiled between the first frame after the models load and the end of the Relight;
- Josh's PC's CPU median at most **8 ms**: a quarter of a 33 ms (30 fps) frame, allowing her CPU to be four times slower.

The high tier keeps 081's bar and its look.

**Stop rule.** If the low tier is over any count after F2b, the builder stops and reports the rows ("stop 084 F2b"). It does not drop dressing, shorten the reach past F2b's rule, change materials or move the camera to pass. The main session takes the rows to Josh; the next levers (props dropped in the low tier, a cheaper material in the low tier) are his to choose.

**Order.**
| PR | Section | Owner | After | Cases |
| --- | --- | --- | --- | --- |
| F1 | The low tier: pixels, antialias and lights, chosen for her. **Merged** (PR #163) | renderer | G1 on F | 2 added |
| — | M3a: the protocol above, `main` against F1's branch | main session | F1 built, before it merges | |
| F2a | The other instancers cull in chunks (081 F2, as cut). **Merged** (PR #164) | renderer | F1 merges (both edit `cityview.ts`); G1 on F | 1 added |
| F2b | The low tier draws the city within reach, and the still city stops updating its matrices | renderer | F2a merges; F-5 answered | 2 added |
| — | M3b: the protocol above, against the bar | main session | F2b built, before it merges | |
| F3 | A Graphics setting and a frame readout in the game | ui | F1 merges; F-6 answered. Beside F2a and F2b | 2 added |

No rule of the GDD, the grid or the city grammar changes, so there is no `pipeline-designer` pre-check and no `tickets/rules-coverage.md` row moves. No stage, city number or puzzle file changes. No new dependency.

#### F1 · The low tier: pixels, antialias and lights, chosen for her (renderer). Branch `ticket/084f1-quality-tier`, after G1 on F
**Goal.** On a Surface Go class machine the game picks the low tier by itself: the city renders at ratio 1 with no antialias and at most 8 street lights, and otherwise looks the same. On Josh's PC it stays the high tier, unchanged. `quality=low` or `quality=high` in the address forces either, in every build.

**How (the architect's choice).** A new `src/render3d/quality.ts`, against `src/core/quality.ts` (in core now):
- `chooseQuality(signals: QualitySignals): QualityChoice`, pure. The first match wins: `address`, then `saved`, then `gpu` (the renderer string matches `LOW_GPU`), then `memory` (`deviceMemoryGb` at most 4); otherwise `high`, reason `default`. `LOW_GPU` matches Intel "UHD Graphics" and "HD Graphics" (not "Iris"), the software renderers (SwiftShader, llvmpipe, Microsoft Basic Render Driver) and the mobile GPUs (Mali, Adreno, PowerVR).
- `qualityFromAddress(search): QualityTier | null` reads `QUALITY_PARAM` in every build.
- `qualitySignals(search, saved): QualitySignals`: the address, the renderer string from a throwaway 1 x 1 WebGL context (`WEBGL_debug_renderer_info`'s `UNMASKED_RENDERER_WEBGL` where offered, else `RENDERER`; then `WEBGL_lose_context`), and `navigator.deviceMemory`. No WebGL: renderer null.
- `initPageQuality(saved: QualityTier | null): QualityChoice` chooses once per page and keeps it; `pageQuality()` returns it, choosing with `saved` null if nothing called `initPageQuality` first. Both are exported from `src/render3d/index.ts` for F3.
- `QUALITY_SETTINGS: Record<QualityTier, { maxPixelRatio: number; antialias: boolean; streetLightsMax: number }>`: high is `{ 2, true, STREET_LIGHTS_MAX }` (today's values), low is `{ 1, false, 8 }`.

**Acceptance criteria.**
1. [ ] **The choice.** `chooseQuality` applies the order above. **test**: 1 case, a table:
   - an address `low` beats a saved `high` and a desktop GPU string; a saved `low` beats a desktop GPU string;
   - with neither, Edge's Surface Go 2 string `ANGLE (Intel, Intel(R) UHD Graphics 615 (0x0000591E) Direct3D11 vs_5_0 ps_5_0, D3D11)` is `low` / `gpu`, and a Laptop Go string `ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)` is `low` / `gpu`;
   - an `Intel(R) Iris(R) Xe Graphics` string and an NVIDIA GeForce string are `high` / `default`;
   - a null string with `deviceMemoryGb` 4 is `low` / `memory`; a null string with 8 is `high` / `default`.
2. [ ] **The address switch.** `qualityFromAddress` reads `quality=low` and `quality=high` and nothing else. **test**: 1 case: `?quality=low` is low, `?puzzle=s06&quality=high` is high, and `?quality=LOW` (exact values only), `?quality=` and no switch are null.
3. [ ] **The tier is applied wherever a context or a ratio is made.**
   - `glForCanvas` makes its context with `QUALITY_SETTINGS[pageQuality().tier].antialias`.
   - The play view (`createCityPlayRenderer3d`) and the title (`createTitleView`) cap their ratio at the tier's `maxPixelRatio`. The dev `dpr=N` switch still overrides it, for measuring.
   - The street-light pool holds `min(lights=N, or else the tier's streetLightsMax; STREET_LIGHTS_MAX)` lights, made at build, so no program compiles in play.
   - The overlay's Canvas 2D keeps the device's ratio (capped at 2, as today), so labels and icons stay sharp on her screen.
   - The asset viewer and the dev routes (`city=plan`, `city=tiles`, `assemble`) are unchanged.

   **no test**: values passed through existing paths; checked in criterion 5.
4. [ ] **`perf=1` names the tier.** Its first line adds `quality=<tier> (<reason>; <renderer string, or "renderer hidden">)` and the number of street lights made. **browser**.
5. [ ] **Seen, and measured (M3a).** On Josh's PC, `s06-behind-the-fuse`: with no switch, the HUD, overlay and city look as on `main`, and `perf=1` says `quality=high (default; ...)`. With `quality=low` the city's edges are softer, the overlay's labels are still sharp, at most 8 street lights are made, and no program compiles after the first frame. The builder reports `perf=1`'s lines for both at 1280 x 720; the main session adds the M3a rows (the protocol above). **browser**.

**Count.** 2 added, in a new `src/render3d/quality.test.ts` (under 2 s; the cases import no Three).

**Files.** New `src/render3d/quality.ts` and `quality.test.ts`; `src/render3d/index.ts` (the export); `src/render3d/title3d.ts` (`glForCanvas` and `createTitleView`'s ratio only); `src/render3d/cityview.ts` (the ratio, the street-light pool's size and the `perf=1` line only; today one `dpr` feeds both `gl.setPixelRatio` and the overlay, so the view's ratio is split from the overlay's, which keeps `opts.dpr`; not `jobFrame`, the live layer or the FX); `src/render3d/renderer.ts` (only if the ratio is capped there instead). **Must not:** `windows.ts` (`STREET_LIGHTS_MAX` stays 32), `lighting.ts`, `lightrig.ts`, `plan3d.ts`, `src/core/` (the types are in), `src/ui/`, `src/main.ts`. If the saved setting needs `main.ts`, that is F3's.

#### F2a · The other instancers cull in chunks (renderer). Branch `ticket/084f2a-chunked-instancers`, after F1 merges
This is 081 F2 as it was cut on 24 Nov 2026 (its goal, how, criteria 1 and 2, and files). It was not built then because M2 met the high bar on Josh's PC. It is needed now because F2b's reach can drop only what is chunked: today the dressing alone is about 2.1 M triangles behind one bounding sphere per key. Read 081 F2's text with these changes:
- `chunk_m` is passed in **both tiers**, so the high tier also stops drawing street-tile, dressing, furniture and circuit chunks outside the view. The look does not change.
- 081's criterion 3 ("The bar") is replaced by **fewer triangles, few more calls.** The builder reports `perf=1` at 1287 x 1178 on P0, high tier, before power, against `main`: triangles lower, and draw calls at most `main`'s + 10 % (each key now draws once per chunk in view, so a small rise is expected). Over 10 %, the builder stops and reports ("stop 084 F2a"); it does not grow the chunk to pass. **browser**.

**Count.** 1 added, at most 4 rewritten (the builder lists them).

**Files.** As 081 F2: `src/render3d/tilecity3d.ts`, `models3d.ts` (`dressGroup`), `circuitdraw.ts` (`circuitGroup`), `plan3d.ts` and `cityview.ts` (passing `chunk_m`), and their tests. **Must not:** `quality.ts`, `windows.ts`, everything outside `src/render3d/`.

#### F2b · The low tier draws the city within reach, and the still city stops updating its matrices (renderer). Branch `ticket/084f2b-low-reach`, after F2a merges (merged, PR #164) and F-5 is answered (answered). Re-cut 29 Nov 2026
**Goal.** In the low tier only the chunks within a reach of where the camera looks are drawn, and a night fog hides the edge, so her machine draws the district and its surroundings, not the whole 6 x 6 city. Nothing the puzzle needs is ever cut. In both tiers, the city's pieces that never move stop recomputing their matrices every frame. The high tier looks unchanged. (Written for F-5's answer: Josh, 29 Nov 2026, on a card: "Fade past a reach (Recommended)".)

**Re-cut 29 Nov 2026, before the builder starts.**
- **The matrices (criterion 5, new).** Josh, 29 Nov 2026, on a card: **"Add it to F2b (Recommended)"**. He was asked whether F2b should also stop the per-frame matrix update of the about 9,000 static instancers F2a leaves (F2a's review, risk "Object count", and could-improve 4). `matrixAutoUpdate` is on for every one of them, so each frame Three recomposes each one's matrix and multiplies it into its world matrix, although nothing in the city moves after the build. That is CPU time on her two-core chip. It applies to **both tiers**: it changes no pixel, and the high tier has the same 9,000 objects. I see no reason to keep it to the low tier.
- **What the reach cannot drop (F2a's review, could-improve 3).** F2a left these parts unchunked, each one instancer or mesh for the whole city: the code-drawn roads (`tile:code-road`), pavements (`tile:code-pavement`) and kerb strips (`tile:kerb-strips`), the circuit's placeholder boxes, the line-set wires, and the code fire-escape boxes (`dress:escape-code`). **They stay city-wide in both tiers, and F2b does not chunk them.** The reason: together they are a handful of draw calls and tens of thousands of triangles, against F-3's bar of 800 calls and 3.0 M triangles. Chunking them would turn each single call into one call per chunk in view, more calls for a few triangles. It would also put F2b into `tilecity3d.ts`, `plan3d.ts` and `circuitdraw.ts` again. The placeholder boxes and line-set wires are drawn only when a model fails to load. Beyond the reach the fog fades them to the night colour like everything else, so no hard edge shows. If M3b shows they matter, chunking them is a section of its own.
- **One of them has to move.** `dress:escape-code` is a child of the first fire-escape chunk (`models3d.ts`, "Under the escape's own mesh"). A chunk hidden by the reach hides its children, so that chunk going out of reach would take every code-drawn fire-escape box in the city with it. F2b re-parents the boxes onto the dressing group itself. The host's own matrix is the identity, so they draw where they did, and the high tier is unchanged: Three tests a culled parent's children on their own, so frustum culling never hid them.

**How (the architect's choice).**
- **The reach.** `QUALITY_SETTINGS` gains `reachM: number`: high `Infinity`, low **120** (about two blocks with their streets beyond the district). `reachVisible(chunks, target, reachM, keep)` sets each chunk instancer's `visible`. A chunk is drawn if its bounding sphere comes within `reachM` of the camera's look-at point on the ground, or if it meets `keep` (the puzzle's `jobFrame` box), whatever the distance. `chunks` is only the instancers F2a split and the building chunks (081 F1a); the city-wide parts above are never passed, so they are never hidden. It runs when the camera moves (pan, zoom, recentre) and after a rebuild, not every frame.
- **The fog.** In the low tier the scene gets a `Fog` in the night background's colour, from `0.6 x reachM` to `reachM` beyond the look-at distance. It is set through one optional argument of `applyLightMode` (the rig owns fog). The furthest zoom-out (081 E5, 1.5 times the district's distance) stays inside the reach.
- **The matrices.** `freezeStatic(root)` in `quality.ts`:
  - calls `root.updateMatrixWorld(true)` once;
  - then sets `matrixAutoUpdate = false` on `root` and every descendant;
  - and sets `matrixWorldAutoUpdate = false` on `root`, so the renderer's per-frame walk skips the whole subtree.

  `cityview.ts` calls it on `city.group` each time the city is built or rebuilt (the model load swaps it). It also calls it on each new `circuit.group` after `standCircuit` adds it, because the renderer no longer walks `city.group` and would not place the new circuit itself. The live layer, the effects, the sky dome (it follows the camera), the lights, the pick group, the cue and the camera are outside `city.group`, are never frozen, and keep moving. Before freezing, the builder checks that nothing writes a position, rotation, scale or `matrix` under `city.group` after the build (a grep of `cityview.ts`, `windows.ts`, `relight3d.ts` and `circuitdraw.ts`). If something does, that subtree is left live, and the builder names it in the reply. Instance matrices (`setMatrixAt`) and window levels are buffers, not object matrices, so they are unaffected.

**Acceptance criteria.**
1. [ ] **Within reach, or the puzzle's.** **test**: 1 case, on a fixture of four chunk spheres and a `keep` box: a chunk near the target is drawn; one beyond the reach is hidden; one beyond the reach that meets `keep` is drawn; with `reachM` `Infinity` all four are drawn.
2. [ ] **The edge is fogged, in the low tier only.** With `quality=low` the far blocks fade into the night colour, and no hard edge shows at the opening or at the furthest zoom-out, the city-wide roads, pavements and kerbs included. With `quality=high` there is no fog, as on `main`. **browser**.
3. [ ] **The bar (M3b).** The builder reports the protocol's rows on s06 and P0 at 1280 x 720, `quality=low`, before power and after the Relight, and the main session checks them against F-3's bar. Over any count, the stop rule applies. The rows also give the high tier's CPU median against `main`'s at the same view, for criterion 5. **browser**.
4. [ ] Josh plays s06 with `quality=low`: every goal building, control, fault and wire of the puzzle is drawn, at the opening and when panned to the district's edge. The fire escapes within reach keep their code-drawn ladders and boxes. **browser**.
5. [ ] **The still city is frozen, in both tiers.** **test**: 1 case, on a fixture: a group holding an offset mesh with an offset child. After `freezeStatic(group)`, `matrixAutoUpdate` is false on all three and `matrixWorldAutoUpdate` is false on the group. The child's `matrixWorld` is its true placement. Moving the group's `position` and calling the parent scene's `updateMatrixWorld()` leaves the child's `matrixWorld` unchanged. Seen in the browser (with criterion 4): after a Relight that rebuilds the circuit, the wires, poles and components stand where they did on `main`, and the street lights, effects and sky still move.

**Count.** 2 added (criteria 1 and 5, in `quality.test.ts`; no Three renderer and no WebGL, the fixture is plain `Object3D`s).

**Files.** `src/render3d/quality.ts` (`reachM`, `reachVisible`, `freezeStatic`) and `quality.test.ts`; `src/render3d/cityview.ts` (calling `reachVisible` when the camera moves and after a rebuild, `freezeStatic` after the city's build and each `standCircuit`, and the fog argument); `src/render3d/lightrig.ts` (`applyLightMode`'s optional fog only); `src/render3d/models3d.ts` (`dressGroup`'s parent for `dress:escape-code` only). **Must not:** `lighting.ts`'s modes, `tilecity3d.ts` (its rig, zoom limits and code-drawn parts), `plan3d.ts`, `circuitdraw.ts`, `windows.ts`, `src/ui/`, `src/main.ts`, `src/core/`. If freezing needs a change in any of them, the builder stops and reports.

#### F3 · A Graphics setting and a frame readout in the game (ui). Branch `ticket/084f3-graphics-setting`, after F1 merges and F-6 is answered
**Goal.** Alice, or anyone, can switch between "Fast" and "Sharp" graphics in the game and see the frame rate, with no address switch. The itch.io page runs the game in an iframe, so `quality=` on the itch page's address never reaches it. (Written for F-6's recommended answer.)

**How (the architect's choice).**
- A "Graphics" row in the sound popover (`src/ui/controls.ts` and its DOM in `src/ui/index.ts`): "Auto (Fast)" or "Auto (Sharp)" (naming the tier chosen, from `pageQuality()`), "Fast" and "Sharp".
- The choice is stored under `QUALITY_STORAGE_KEY`: `"low"`, `"high"`, or removed for Auto. `main.ts` reads it and calls `initPageQuality(saved)` before any view or title is made. A change reloads the page, because antialias is fixed when the context is made; the row says so.
- Beside it, "Show frame rate" (off by default, kept under its own key in `src/ui/`): a small corner readout of the frames per second, from the median of the last 60 intervals of `main.ts`'s frame loop, updated twice a second.

**Acceptance criteria.**
1. [ ] **The saved choice.** `readQuality(storage)` returns `"low"`, `"high"` or null (Auto) and ignores anything else, using `isQualityTier`; `writeQuality(storage, tier | null)` stores or removes it; a storage that throws reads as null. **test**: 1 case.
2. [ ] **The readout's number.** `frameRate(intervalsMs)` is 1000 over the median interval, and 0 for none. **test**: 1 case.
3. [ ] **Before any view.** `main.ts` calls `initPageQuality` with the saved choice before the splash's backdrop is made, so the title and the play view share one tier. **no test**: one call, checked in criterion 4.
4. [ ] **Seen, in the itch build.** Serve the itch build with `npx vite preview` (083 A's criterion 5 route). Choose Fast: the page reloads and the city is softer. "Show frame rate" puts a number in a corner, where it covers neither the HUD, the goal list nor a marker. Auto again brings back the chosen tier. **browser**.

**Count.** 2 added.

**Files.** `src/ui/` (the settings row and its helpers, in `controls.ts` and `index.ts` or a new file) and its test; `src/main.ts` (the `initPageQuality` call, the reload, the readout's frame intervals). **Must not:** `src/render3d/`, `src/core/`. `src/ui/` never imports `src/render3d/`: `main.ts` calls `initPageQuality` and passes the chosen tier to the ui, as it fills the tips box's drawers (TI3).

---

#### I · A callout on the parts panel (ui). Branch `ticket/084i-parts-callout`, after G1 on I. Added 29 Nov 2026. **Approved** (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)")
**Josh, 29 Nov 2026, in chat:** "There should be a tool tip in mission 4 to let the player know that they have inventory." **G1:** Josh, 29 Nov 2026, on a card: "Approve (Recommended)". I-1: "First stage with parts (Recommended)". I-2: "Leave it (Recommended)".

**Goal.** The first time a player carries a part (s04, "The spark", in the series: its one wire), a bubble beside the parts panel at the bottom left says what the panel holds, and the panel's border brightens while it shows. "Got it" closes it, as with any of C's callouts, and it never shows again for that player.

**How (the architect's choice: C's callout with one more kind, anchored on a HUD element).** s04's tips box (E2a) already says "That spends one wire from the parts you carry." but does not show where they are. A new guide (D) would be a puzzle file's field and a second owner, and the guide is s01 to s03 only. C's callouts already give one bubble beside an anchor, "Got it", seen once and saved, cleared with the progress, and blocked while the tips box is open, during a guide, the Relight and the splash. So I adds one kind to C's list, and its anchor comes from the ui's own DOM, not the renderer:
- `CalloutKind = SymbolKind | "parts"` in `src/ui/onboarding.ts`. `"parts"` is a ui kind, not a `SymbolKind`: the overlay never draws or reports it, and it is not a tips token (`TIP_ICONS` is unchanged, so TI's drawers are untouched). `CALLOUT_ORDER`, `CALLOUT_TEXT`, `CalloutPick`, `CalloutFrame.anchors`, `nextCallout`, `loadSeen` and `saveSeen` take `CalloutKind` (a `SymbolAnchor` is already a `CalloutAnchor`). `"parts"` goes in `CALLOUT_ORDER` after `building` and before `fusebox`, ahead of every fault kind, so on s04 it shows before the break's own callout.
- **How the anchor reaches the callout.** The parts panel is the ui's own element (`.inventory`, in `mountUI`), and the ui layer covers the canvas exactly, so the panel's rect in the ui root's px is in canvas CSS px, the frame the renderer's anchors use. `partsAnchor(panel, parts)`, pure, gives `{ kind: "parts", id: PARTS_ANCHOR_ID, x: panel.right, y: (panel.top + panel.bottom) / 2, onScreen: true }` when `parts` is not empty and the panel has a size, else null. `UI.partsAnchor()` measures the panel and calls it; `main.ts` adds it to the renderer's `symbols()` before `callout.update`. The panel is already in `measureBlockers` (`.inventory`), so C's `place` keeps the bubble off it and off the anchor's 44 px circle: it sits beside the panel, never over it.
- **The pointer.** The overlay's focus ring is drawn on the canvas and cannot ring a DOM panel, so while the parts callout shows, `main.ts` passes `MapOverlay.focus` null and calls `UI.focusParts(true)`, which adds a class that brightens the panel's border (an outline rule in `INVENTORY_CSS`); `focusParts(false)` when it goes.

**Acceptance criteria.**
1. [ ] **The kind and its anchor.** `partsAnchor` gives null with no parts or a panel of no size, and an on-screen anchor at the panel's right edge, halfway up, with a part. `nextCallout` given the parts anchor and a `break` anchor, neither seen, picks `parts`; with `parts` seen, `break`. **test**: 1 case in `src/ui/onboarding.test.ts`.
2. [ ] **Seen, saved.** `"parts"` survives `saveSeen` then `loadSeen` (an unknown kind is dropped there, so a kind left out of `CALLOUT_ORDER` would show on every play); the stage select's clear-progress clears it with the rest (C3, unchanged). **test**: 1 case in `src/ui/onboarding.test.ts`.
3. [ ] **The line.** `CALLOUT_TEXT.parts` is "Your parts: bulbs, fuses and wires, and how many of each. Mending something uses them up." (Josh tunes the words.) It names the three things the panel's icons stand for, in the panel's order, so a player who cannot read the icons still can; no "feed". **no test**: one string; the reviewer reads it.
4. [ ] **When it shows and goes.** As every C callout: due once the player carries at least one part, which in the series is first s04 (s01 to s03 start with none); held while the tips box is open (so on s04 it follows "Got it" on the box), during a guide, during the Relight and on the win splash; gone on its "Got it" (focusable, Enter works) or on the player's next throw or repair, either of which marks it seen; never again until progress is cleared. Its text is in the DOM. The panel's border is bright exactly while it shows, and nothing on the map is ringed meanwhile. **browser** (criterion 5).
5. [ ] **A first play.** `npm run dev`, clear progress on the stage select, play s01 to s03 (no parts callout), then s04: the tips box opens; after its "Got it" the bubble stands beside the parts panel with the line above, the panel ringed and clear of the bubble; "Got it" closes both. Replay s04: no parts callout. Clear progress and open s04 again: it shows again. In a narrow window (about 800 px wide) the bubble still sits clear of the panel and the HUD. **browser**.

**Count.** 2 added (criteria 1 and 2). No existing case removed or rewritten; C's cases still pass, since every `SymbolKind` is a `CalloutKind`.

**Files.** `src/ui/onboarding.ts` (`CalloutKind`, `CalloutAnchor`, `PARTS_ANCHOR_ID`, `partsAnchor`, the order and the line) and `src/ui/onboarding.test.ts`; `src/ui/index.ts` (`UI.partsAnchor`, `UI.focusParts`, the outline rule in `INVENTORY_CSS`); `src/main.ts` (the anchor added to the frame's anchors; focus null and `focusParts` while it shows). **Must not:** `src/core/` (the kind is the ui's), `src/render3d/` (the renderer reports nothing new), `src/play/`, `puzzles/` (s04's tips box is not reworded; I-2). If the callout needs a change in any of them, the builder stops and reports.

---

#### L · A lamp on every building that draws power (renderer). Branch `ticket/084l-scenery-lamps`, after G1 on L. Added 29 Nov 2026. **Approved** (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)")
**Josh, 29 Nov 2026, in chat:** "Each building should have a lamp icon to indicate it's drawing power. If the switch it's toggled left, the only obvious indicator is that the number says "+1" on the switch." He sent two screenshots of `s02-this-way-or-that`: the HUD's power source at "1 of 4" and "2 of 4", the two switches, and "Building 1" on its goal arrow. **G1:** Josh, 29 Nov 2026, on a card: "Approve (Recommended)". L-1: "Every wired one (Recommended)". L-2: "Same bulb, same size (Recommended)".

**What the player cannot see (read at cfdb64d).** The screenshots are s02. It has one power source of capacity 4, `sw_corner` on the corner pole under it, `sw_pump` two spans down `z:6`, and three numbered buildings: `pump_house` (Building 1, the goal, off screen below, so its marker is an edge arrow), `home` (Building 2) and `store` (Building 3). s02's note also lists two **scenery buildings** (081 section S). `block:6:1/a|outer|-x|54,18` has its drop on `l_mid`'s carrier pole `pole:z:6:hi:92.50`, between the switches. `block:6:1/a|outer|-x|54,22` has its drop on `l_pump`'s first carrier, `pole:z:6:hi:115.83`. The conversion hangs each on the job as a hidden lamp of load 1 (`SCENERY_BUILDING_LOAD`; Josh, 24 Nov 2026: "Yes, they add load", "Whole"). So each draws on the power source and counts in the HUD and in the switch's "+n" (`LoadPreviewEntry.delta`: "scenery included"). But a hidden id "gets no overlay icon" (`CityPuzzleConverted.hidden`'s doc; `overlayIcons` walks `converted.places`, which holds no hidden id). A scenery building's windows light (081 S4, on the building's own faces) and its drop glows, and that is all.
- **Screenshot 2, the start, "1 of 4".** `sw_corner` is turned left, to `home`, so Building 2's bulb is lit. `sw_pump` has no power, and Building 3's bulb is the hollow circle (the unlit lamp glyph). `sw_corner` reads **+1**: throwing it darkens Building 2 (−1) and lights Building 3 (+1) and the house at `54,18` (+1). On screen the player sees one bulb go out and one come on, a net 0, so the "+1" has nothing to point at. This is Josh's "toggled left".
- **Screenshot 1, after that throw, "2 of 4".** Building 3's bulb is lit (beside `sw_pump`); Building 2's is the hollow circle on the right. The "2" is Building 3 plus the house at `54,18`. That house shows only as the short glowing stub that leaves the wire between the switches toward the block (its drop) and ends at no icon. Its windows face `z:6`, away from this camera. `sw_pump` reads **+1** (Building 3 off; Building 1 and the house at `54,22` on) and `sw_corner` reads **−1** (Building 2 on; Building 3 and `54,18` off). Again, one extra building each way that nothing on screen names.
- **So:** the building nobody can see is a **scenery building**. It is not a goal and not in the goal list: it is not a file lamp, `buildingNames` gives it no number (084 A1), and it is never a target (081 S1). Today a powered scenery building shows lit windows (on whichever faces the camera sees) and a glowing drop, but no icon. An unpowered one shows nothing at all. A numbered building shows its bulb, lit or hollow (`drawLampGlyph`, by `look.lit`), and a goal building also has B's star marker above its roof (or an edge arrow). The buildings L1 lights because they back onto a lamp's building draw no load of their own and are not part of this.

**Goal.** Every building wired to the job carries a bulb at its drop, the same bulb the numbered buildings carry: lit while it draws power, hollow while it does not. A switch's "+1" can then be counted on screen: the bulbs that would go out and the ones that would come on.

**How (the architect's choice, for L-1's answer, "Every wired one (Recommended)").**
- `overlaySceneryIcons(converted, state, project, ctx, icons)`, pure, in `overlay.ts`, gives one icon per building in `converted.scenery` (building id to hidden lamp id), in `Object.entries` order. Each stands at its building's drop wall point (`placePoint({ building }, layer, ...)`), placed the way a `{ building }` file lamp's icon is. Its look is its hidden lamp's (`nodeLook(state, lampId)`), drawn with a file lamp's glyph spec (`type: "lamp"`, `target: false`, `faulted: false`). So lit, hollow and the brownout read exactly as on a numbered building's bulb. Several buildings that share one hidden lamp each get their own icon, so each bulb is one load.
- No icon for a building with no drop in the layer, or whose drop point is behind the camera or off the canvas. No icon either for a building a file lamp stands on (a file lamp's `{ building }` place): it keeps its own numbered bulb.
- Size: the icon size times `SCENERY_ICON_SCALE` (exported, 1: L-2, "Same bulb, same size (Recommended)"; Josh may tune it by eye after playing). An icon closer than the icon size to a file icon (`icons`) or to an earlier scenery icon is nudged by `OVERLAY_NUDGE`, as `overlayIcons` nudges.
- A new type, `OverlaySceneryIcon { building, lamp, x, y, size, spec }`, is kept **out of** `OverlayIcon[]`. So, by construction, a scenery bulb has no hit circle (`overlayHit`, `cityHit` and `placeAt` never see it, and a click there goes to the 3D pick, where scenery gives null). It also has no hover prompt, no preview number (`overlayLabels`), no idle ring, no focus ring and **no symbol anchor**. `overlaySymbols` is unchanged, so C's `building` callout still points at a numbered building, and B's criterion-4 case is unchanged.
- `paintOverlay` draws the scenery icons **before** the file icons, breaks and markers, so a numbered bulb, a control or a goal star is always on top of one.
- Each scenery building's drop point is found once per circuit build and cached (the layer's drops are city-wide), not searched every frame.

**How it sits with B's markers and the icons.** The goal marker stands over the roof of a **target** building, and a scenery building is never a target, so a bulb never stands in for a marker. Josh's "Never under the HUD" decides only whether a **marker** is on screen or becomes an edge arrow. A scenery bulb follows the icons' rule instead (drawn when its point is on the canvas, left out when it is off), as every numbered bulb, switch and breaker does today, and the HUD panels cover it as they cover those. Nothing dodges: Josh did not choose label dodging (B), so a bulb is not moved for a marker's name pill, and the pill, drawn later, covers it where they meet. The tips box's `{building}` token (TI) draws the same lit bulb, so its lines now speak for these buildings too.

**Acceptance criteria.**
1. [ ] **`overlaySceneryIcons`.** B's `mini()` fixture in `overlay.test.ts` is extended with three drops and `scenery: { b1: "s~1", b2: "s~1", b3: "s~2", b4: "s~2" }`, where `b4` has no drop in the layer. With `s~1` in `state.lit` and `s~2` not, there is one icon each for `b1`, `b2` and `b3` and none for `b4`. `b1` and `b2` are lit and `b3` is hollow, all three `type: "lamp"` and `target: false`. `b3`'s drop, placed on a file icon's point, is nudged off it, and a drop off the canvas gives no icon. **test**: 1 case.
2. [ ] **Out of the picks and the anchors.** The scenery icons are not in `OverlayIcon[]`. `hitTest` at a scenery bulb gives what it gave before L (the 3D pick's answer), `symbols()` reports no anchor for it, and no number or ring is drawn by it. **no test**: it holds by construction (a separate list that `overlayHit`, `cityHit`, `overlayLabels` and `overlaySymbols` are never given); the reviewer reads `cityview.ts`'s calls.
3. [ ] **Drawn, under the rest.** `paintOverlay` draws each scenery icon with `drawNodeGlyph` before the file icons, and `SCENERY_ICON_SCALE` is exported for Josh to tune. **browser** (criterion 4).
4. [ ] **Seen on s02 and on a busy stage.** `npm run dev`, `s02-this-way-or-that`. At the start (1 of 4), Building 2's bulb is lit, and two more bulbs stand on the block's `z:6` side, both hollow: one between the switches, one past `sw_pump` toward the corner. Throw `sw_corner` (it read +1): Building 2 goes hollow, Building 3's bulb and the one between the switches light, and the HUD reads 2 of 4 with two lit bulbs. Throw `sw_pump` (+1): Building 3 goes hollow, Building 1 and the bulb past `sw_pump` light, 3 of 4. Clicking or hovering a scenery bulb throws, mends and prompts nothing. Then `s25-the-whole-chain` (the most scenery): the bulbs hide no control and no goal marker, and a brownout reads on them as on the numbered bulbs. **browser**.

**Count.** 1 added (criterion 1, in `overlay.test.ts`). No case removed or rewritten: B's anchor case and the hit case are unchanged, since nothing they read changes.

**Files.** `src/render3d/overlay.ts` (`OverlaySceneryIcon`, `overlaySceneryIcons`, `SCENERY_ICON_SCALE`) and `overlay.test.ts` (the `mini()` fixture and one case); `src/render3d/cityview.ts` (the cached drop points, the call each frame, and `paintOverlay` drawing them). **Must not:** `src/core/` (`converted.scenery` and `hidden` already hold all it needs), `src/city/circuit/` (the conversion), `src/grid/`, `src/play/`, `src/ui/`, `src/main.ts`, `puzzles/`, `windows.ts` (the windows already light) and `glyphs.ts` (the lamp glyph is reused as it is). If the bulbs need a change in any of them, the builder stops and reports. It runs beside I (ui; no file shared).

---

## Files
Per section, above (M1 to M6 included). This cut: `tickets/084-first-play.md`, `src/core/onboarding.ts` (new: `SymbolKind`, `SymbolAnchor`, `GuideUntil`, `GuideStep`, `GUIDE_TEXT_MAX`), `src/core/citycircuit.ts` (`CityPuzzle.guide?`), `src/core/index.ts` (the export), `tickets/rules-coverage.md` (two rows). The re-cut of 28 Nov 2026 (T, A1b): this file, `src/core/onboarding.ts` (adds `PuzzleTips`, `TIPS_TITLE_MAX`, `TIPS_LINE_MAX`, `TIPS_MAX_LINES`), `src/core/citycircuit.ts` (`CityPuzzle.tips?`), `tickets/rules-coverage.md` (the Relight row names 084 T3). The TI re-cut (28 Nov 2026): this file and `src/core/onboarding.ts` (adds `TipIcon`, `TIP_ICONS`, `TipLinePart`, `TIPS_ICONS_PER_LINE`). The F re-cut (29 Nov 2026): this file, new `src/core/quality.ts` and its export in `src/core/index.ts`. The I re-cut (29 Nov 2026): this file only; I needs no core type. The L re-cut (29 Nov 2026): this file only; L needs no core type (`CityPuzzleConverted.scenery` and `hidden` exist since 081 S1).

## Interfaces
- **In core now (this cut):** `src/core/onboarding.ts` as listed, exported from `src/core/index.ts`; `CityPuzzle.guide?: readonly GuideStep[]`. Typechecked (`npx tsc --noEmit`, clean). The validator for `guide` and `buildingNames` are A1's, after G1.
- **Added by B, in the renderer's own file:** `MapSymbols { symbols(): readonly SymbolAnchor[]; goalArrowAt(x: number, y: number): string | null }` and `MapOverlay.focus?: string | null` in `src/render3d/maprender.ts`. C and D2 code against them after B merges.
- **Added by A2:** `UIDeps.names?: ReadonlyMap<string, string>`.
- **No new event, no new dependency.** The guide listens to the existing `breaker:thrown`, `switch:thrown` and `repair:completed`.
- **In core now (the T re-cut):** `PuzzleTips { title: string; lines: readonly string[] }`, `TIPS_TITLE_MAX` (40), `TIPS_LINE_MAX` (160), `TIPS_MAX_LINES` (4) in `src/core/onboarding.ts` (exported through `src/core/index.ts`'s existing `export *`); `CityPuzzle.tips?: PuzzleTips`. Typechecked (`npx tsc --noEmit`, clean). The validator is T1's; the conversion's drop is A1b's.
- **Added by T3, in the ui's own file:** `firstPlayOrder` and `tipsBox` in `src/ui/onboarding.ts`. No new event: the clock hold is a dt of 0 in `main.ts`'s frame loop. No new dependency.
- **In core now (the TI re-cut):** `TipIcon` (= `SymbolKind`), `TIP_ICONS` (every kind, in `SymbolKind`'s order), `TipLinePart = { text } | { icon }`, `TIPS_ICONS_PER_LINE` (2) in `src/core/onboarding.ts`. Typechecked (`npx tsc --noEmit`, clean). `tipLineParts(line)` and the token checks are TI1's, in `load.ts`.
- **Added by TI2, in the renderer's files:** `drawTipIcon(c: GlyphContext, kind: TipIcon, size: number): void` in `src/render3d/tipicon.ts`; `drawOverlayLabel` and `drawBreakIcon` in `glyphs.ts`.
- **Added by TI2b, in the renderer's files:** `tipIconWidth(c: GlyphContext, kind: TipIcon, size: number): number` in `src/render3d/tipicon.ts`; `drawTipIcon`'s signature does not change.
- **Added by TI3 (as built, re-cut 28 Nov 2026):** `DrawTipIcon = (c: CanvasRenderingContext2D, kind: TipIcon, size: number) => void` in `src/ui/onboarding.ts`, taken as the optional third parameter of `mountTipsBox(root, tips, drawTipIcon?)`, not `UIDeps.drawTipIcon`: `mountUI` never mounts the tips box (TI3's review agreed). Criterion 4 adds an optional fourth parameter, `tipIconWidth?: (c: CanvasRenderingContext2D, kind: TipIcon, size: number) => number`. `main.ts` fills both from the renderer; `TIP_ICON_PX`, `TIP_ICON_WORDS` and `tipLineView` in `src/ui/onboarding.ts`. The ui never imports `src/render3d/`. No new event, no new dependency.

- **In core now (the F re-cut, 29 Nov 2026):** `src/core/quality.ts`, exported through `src/core/index.ts`: `QualityTier` (`"low" | "high"`), `QUALITY_TIERS`, `QUALITY_PARAM` (`"quality"`), `QUALITY_STORAGE_KEY` (`"rest-circuits.quality.v1"`), `QualityReason`, `QualitySignals`, `QualityChoice`, and the guard `isQualityTier`. Typechecked (`npx tsc --noEmit`, clean). `chooseQuality`, `qualityFromAddress`, `qualitySignals`, `initPageQuality`, `pageQuality` and `QUALITY_SETTINGS` are F1's, in `src/render3d/quality.ts`; `reachVisible` and `reachM` are F2b's; `readQuality`, `writeQuality` and `frameRate` are F3's, in `src/ui/`. No new event. **No new dependency**: `WEBGL_debug_renderer_info`, `WEBGL_lose_context` and `Fog` are the browser's and Three's.

- **Added by I, in the ui's own files (29 Nov 2026):** `CalloutKind = SymbolKind | "parts"`, `CalloutAnchor` (a `SymbolAnchor` whose `kind` is a `CalloutKind`), `PARTS_ANCHOR_ID` and `partsAnchor(panel: BlockRect | null, parts: readonly string[]): CalloutAnchor | null` in `src/ui/onboarding.ts`; `UI.partsAnchor(): CalloutAnchor | null` and `UI.focusParts(on: boolean): void` in `src/ui/index.ts`. Not in core: only the ui makes and reads the kind, and `SymbolKind` stays the renderer's list (widening it would widen `TIP_ICONS` and TI's drawers). No new event, no new dependency.

- **Added by L, in the renderer's own file (29 Nov 2026):** `OverlaySceneryIcon { building: string; lamp: string; x: number; y: number; size: number; spec: GlyphSpec }`, `overlaySceneryIcons(converted: CityPuzzleConverted, state: GridState, project: Project, ctx: OverlayContext, icons: readonly OverlayIcon[]): OverlaySceneryIcon[]` and `SCENERY_ICON_SCALE` in `src/render3d/overlay.ts`. Not in core: only the renderer makes and draws them, and nothing else reads them. No new event, no new dependency.

## Open questions (for Josh)
The first four were answered or settled on 28 Nov 2026 (see *Josh's answers* at the top): 1 "It goes too (Recommended)"; 2 "Remove them too"; 3 not asked, his earlier "Idle pulse (Recommended)" stands, breakers and switches only; 4 "Replace (Recommended)".

Section T: closed on 28 Nov 2026, on cards (see the top of section T): T-1, s09 and s10, "Leave them out (Recommended)"; T-2, the clock while the box is open, "Holds, always (Recommended)"; T-3, a stage already won, "Until won (Recommended)". The cut was written to these defaults, so no section changes.

"Power source": the ruling is for player-facing text; it does not say whether the HUD's "Powersource" (one word, `powersourceName` in `src/core/words.ts`) should become "Power source", two words, to match. Answered 28 Nov 2026, on a card: "Two words (Recommended)". Cut as section W.

**W-1, the test cap.** W rewrites the expected string in 25 existing cases, over the 15 cap, and cannot be split. Proposed: accept it as a string-only rename (no case added, no `it(` line changed), recorded as an exception in the merge message. The other way is to remove about 10 near-duplicate cases in the same PR (rule 6: for example `feeds.test.ts`'s three single-row cases, which repeat `logic.test.ts`'s `capacityReadout` cases). That is Josh's call, and the main session should ask him before pushing.

Section TI2b: none; Josh answered the finding on a card ("Widen them (Recommended)", recorded in TI2b).

Section TI: none. The token form, the kinds and each kind's look are the architect's calls, written above; Josh tunes the looks by eye in TI3's browser check.

**Section F (re-cut 29 Nov 2026).** Recommended answers first. F1 can start on G1 alone; none of these blocks it. G1 on F: Josh, 29 Nov 2026, on a card: "Approve (Recommended)".
- **F-1, her browser and Windows.** Not known. Ask Alice: Settings > System > About (the model name, to confirm Surface Go 2), and the browser she played in (Edge, Chrome, Firefox). Recommended: "Ask her, build F1 meanwhile". **Open**: a question for Alice; Josh will relay it. F1's choice works in Edge and Chrome from the GPU string; if she uses Firefox and it hides the string, she still gets `high` until F3 lets her pick Fast.
- **F-2, which stages were slow, and all the time or only when the camera moves.** Not known. **Open**: a question for Alice; Josh will relay it. Recommended: "Ask her after F3, with the frame readout": send her the next itch build, ask her to turn on "Show frame rate" and read the number on s01 and s06, standing still and while panning. A number from her machine is worth more than her memory of the first play, and the cut does not depend on the answer: if it is slow only while panning, M3b's rows still hold and the main session looks at the overlay's repaint next.
- **F-3, the low tier's bar.** At the opening view, 1280 x 720, `quality=low`: at most 800 draw calls, 3.0 M triangles, 8 point lights, a 1280 x 720 canvas, no program in play, and Josh's PC's CPU median at most 8 ms. Recommended: "Use it as the starting point" (an estimate for UHD 615 at 30 fps; Josh may move it after M3a or after Alice's numbers). **Answered** 29 Nov 2026, Josh, on a card: "Use it as a start (Recommended)".
- **F-4, Josh's PC as her GPU.** If his PC has integrated graphics, Windows Settings > System > Display > Graphics can set Edge to "Power saving", and the main session repeats M3a and M3b there. Recommended: "Check once": a minute in Settings; if there is no integrated GPU, the protocol stands as it is. **Settled** 29 Nov 2026 by the main session, not Josh: his PC shows only an NVIDIA GeForce RTX 3080 (the i7-7700K's integrated graphics is not enabled), so there is no built-in graphics to run Edge on. The integrated-graphics run is dropped; the protocol otherwise stands.
- **F-5, the far city in the low tier (F2b).** Options: "Fade past a reach, low tier only (Recommended)": the blocks more than about 120 m from where the camera looks fade into the night, the puzzle's district is never cut, the high tier is unchanged. "Keep the whole city drawn": F2b is not built, and her machine likely stays under 30 fps. "Drop small props in the low tier": benches, bins and signs go everywhere, buildings and streets stay. **Answered** 29 Nov 2026, Josh, on a card: "Fade past a reach (Recommended)". F2b stands as written.
- **F-6, a Graphics setting and a frame readout in the game (F3).** The itch page runs the game in an iframe, so `quality=low` on the itch address never reaches it. Options: "Add both, in the sound popover (Recommended)": Auto, Fast, Sharp, and "Show frame rate", off by default. "The setting only": no readout, so Alice cannot report a number. "Neither": the automatic choice alone, and Josh opens the iframe's own address to force a tier. **Answered** 29 Nov 2026, Josh, on a card: "Add both (Recommended)". F3 stands as written.

**Section I (cut 29 Nov 2026).** G1: Josh, 29 Nov 2026, on a card: "Approve (Recommended)". Both questions answered the same day, on cards; the cut was written to the recommended answers, so I stands as written.
- **I-1, which stage.** Josh named mission 4. Options: "The first stage with parts (Recommended)": the callout is due the first time the player carries a part, which in the series is s04, so it lands where he asked, and a player who opens a later stage first still gets it once. "s04 only": tied to the stage's id; a player who has not seen it there never does. **Answered** 29 Nov 2026, Josh, on a card: "First stage with parts (Recommended)".
- **I-2, s04's tips box.** Its last line already says "That spends one wire from the parts you carry." Options: "Leave it (Recommended)": the callout, a moment later, shows where they are; no second PR, and the box keeps to the mechanic. "Say where too": the puzzle-designer adds "Your parts are at the bottom left." to that line (a second PR, owner puzzle-designer, after I). **Answered** 29 Nov 2026, Josh, on a card: "Leave it (Recommended)".

**Section L (cut 29 Nov 2026).** G1: Josh, 29 Nov 2026, on a card: "Approve (Recommended)". Both questions answered the same day, on cards; the cut was written to the recommended answers, so L stands as written.
- **L-1, which buildings get a bulb.** His words, "Each building should have a lamp icon to indicate it's drawing power", read two ways for the scenery buildings (the numbered buildings already have one, lit or hollow):
  - **"Every wired building, lit or hollow (Recommended)":** every building on the job's wires gets a bulb, hollow while it draws nothing and lit while it does, as Buildings 1, 2 and 3 are. On s02 at the start there are two hollow bulbs on the `z:6` side, so the player can count a switch's "+1" before throwing it (one bulb goes out, two come on). This is what L is written for.
  - **"Only while it draws":** a bulb appears on a scenery building only while it is powered and goes when it goes dark, as its windows do today. Fewer bulbs on screen, but before the throw the "+1" still has nothing to point at; the player sees why only after. L changes in one line (no icon while its lamp is not lit), and criteria 1 and 4 change to match.
  - **Answered** 29 Nov 2026, Josh, on a card: "Every wired one (Recommended)".
  - A third reading, a bulb on every building in the district, wired or not, is not offered: a building off the job's wires never draws power, so its bulb would always be hollow and would read as something to light.
- **L-2, how a scenery bulb looks beside the numbered ones.** "Same bulb, same size (Recommended)": one look for "a building that draws power", and `SCENERY_ICON_SCALE` stays 1. "Smaller, so Buildings 1, 2 and 3 stand out": `SCENERY_ICON_SCALE` 0.75; the goal list and the guides name only the numbered buildings, so a smaller, unnamed bulb tells the two apart. Either way it is one constant, and Josh may change it after playing. **Answered** 29 Nov 2026, Josh, on a card: "Same bulb, same size (Recommended)".

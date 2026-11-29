ticket: 084-w-hud-power-source
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section W of `tickets/084-first-play.md`: the screen name of the power source becomes "Power source", two words, in every level label, HUD row, brownout notice and hover text. Only `THING_NAMES.powersource` changes; the key, the function names and the test titles stay, and the test files change only in their expected strings.

## Does the branch do it?
The diff against `origin/main` is 7 files: `src/core/words.ts`, `src/ui/logic.ts` (doc comments only), four test files and the ticket.

1. **`THING_NAMES.powersource` is "Power source".** `src/core/words.ts:6` now reads `powersource: "Power source"`. The key `powersource` and `powersourceLabel`, `namedPowersourceLabel`, `onPowersourceText` and `powersourceName` are unchanged. The doc comments in `words.ts` (two) and `src/ui/logic.ts` (three) now spell "Power source". Every player-visible path builds the string from `words.ts`: `capacityReadout`, `capacityRows`, `brownoutNotices` and `noticeFor` in `src/ui/logic.ts:86,110,132,339`, and the feed hover in `src/play/prompt.ts:117`. So the HUD rows, the brownout notices and the hover all change together. The tests are the rewritten expectations: `words.test.ts` (levelLabel x3, THING_NAMES, powersourceLabel, namedPowersourceLabel, the HUD-row composition), `logic.test.ts` (six `capacityReadout` cases, the `noticeFor` brownout case), `feeds.test.ts` (`capacityRows` and `brownoutNotices`) and `prompt.multifeed.test.ts` (the feed hover, the no-limit hover). Each one would fail if the name went back to one word. Met.
2. **Nothing else spells it.** `grep -rn Powersource src/ tools/ tests/`, with the function names filtered out, finds only two things. One is the `logic.test.ts:109` test title, which the ticket keeps. The other is `src/ui/frame.test.ts:146-147`, the `capacityRowsKey` case that compares a literal with itself; the ticket says to leave it, and nothing on screen uses it. A search for string literals holding "powersource" in non-test `src/` finds only the `levelLabel("powersource", …)` key. Nothing in `puzzles/city/` spells "Powersource". Met.
3. **Seen.** This is a browser check, and Josh does it.

**Only expectation lines change.** In the test files, every changed line is an `expect(...)` argument or a line of an expected array. No `it(` or `test(` line is added or removed: the diff's added and removed lines have 0 matches for either. No title changes, and no assertion changes shape. No code outside `words.ts` changes: the `logic.ts` hunks are comments only. Nothing in `puzzles/` changes.

**Tests run.** I ran `npx vitest run --maxWorkers=2` on `src/core/words.test.ts`, `src/play/prompt.multifeed.test.ts`, `src/ui/feeds.test.ts`, `src/ui/logic.test.ts` and `src/ui/frame.test.ts`: 5 files, 117 tests, all passed in 2.1 s.

**Ticket records Josh's words.** The status line and the closed "Power source" open question quote "Two words (Recommended)". W-1 (the test cap) is set out, with the merge message named as where the exception is recorded.

## Rule conflicts and risks
- **Test cap.** The PR rewrites more expectations than the 15 cap allows. By hunk, `feeds.test.ts` has 10 rewritten cases, not the 9 in W's count, so the total is 26, not 25. The `it(` titles at `feeds.test.ts:12,18,24,41,49,65,82,94,98,109` are the ten. Josh's card answer, "Allow it, note why (Recommended)", covers this. The ticket says the exception goes in the merge message. So this is not a must-fix, but the number in the merge message should be 26.
- **Purity.** `src/core/words.ts` is core, not grid or night. No DOM or imports change. No new dependency. No GDD rule is touched.
- **3D game.** `src/grid/` and `src/night/` are untouched.
- **Layout.** "Power source" is one character longer than "Powersource". If a HUD row's box is sized to a fixed width rather than measured, the longest rows (for example "South · Lv2 Power source — using 3 of 2 · Brownout") may now clip. This may occur, not checked; it is a browser question for criterion 3.

## Must fix
none

## Could improve
1. `tickets/084-first-play.md`, W's **Count** and the PR table row 29: the count is 26 (`feeds.test.ts` 10), not 25. The "57 cases in all (37 rewritten)" total should move by one too. The ticket is the architect's file, so this goes to the lead-architect or into the merge message.
2. `tickets/084-first-play.md`, W-1 still reads "Proposed… the main session should ask him before pushing". Josh's answer ("Allow it, note why (Recommended)") could be recorded under W-1, as the "Two words" answer is, so the ticket shows the question closed.
3. Criterion 3: when Josh plays it, check that the longest multi-feed brownout row still fits its HUD box.

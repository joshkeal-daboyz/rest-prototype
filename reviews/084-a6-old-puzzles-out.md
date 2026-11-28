ticket: 084-a6-old-puzzles-out
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section A6 of `tickets/084-first-play.md`: delete the 16 pilot city puzzles, `city-two-ways-round` and `tb-two-clocks` (each with its note) from `puzzles/city/`, so that folder holds only the 25 series puzzles. Nothing that reads those files may break, and `puzzles/SCHEMA.md`'s series paragraph says what was removed, quoting Josh. No code changes and no new tests.

## Does the branch do it?
Compared against `origin/main` (957c278). The local `main` ref is behind, so a diff against it shows unrelated files.

1. **Deleted.** 36 files are deleted: `puzzles/city/01-first-light` to `16-behind-the-first` (`.city.json` and `.md` for each), `city-two-ways-round.city.json` and `.md`, and `tb-two-clocks.city.json` and `.md`. That is the ticket's list, with nothing extra. The only other file changed is `puzzles/SCHEMA.md`. `puzzles/city/` now holds exactly s01 to s25, 50 files. `puzzles/fixtures/` and the s-files are untouched. The fixture `puzzles/fixtures/city-two-ways-round.city.json` and its `.city.md` match the deleted originals except for line endings, so P0 survives. Met.
2. **Nothing breaks.** Every reader of `puzzles/city/` lists the folder rather than naming files: `src/main.ts:37` (glob), `src/render3d/pulsedir.test.ts:22`, `tools/fit.test.ts:253`, `tools/check.ts:93` and `tests/playtest/ladder.ts:11`. Nothing in `src/`, `tools/`, `tests/` or `index.html` opens a deleted file by name. The P0 readers already point at `puzzles/fixtures/`: `convert.test.ts`, `analyze.test.ts`, `check.test.ts:218`, `fit.test.ts:20`, `circuitdraw.test.ts`, `cityframe.test.ts`, `overlay.test.ts` and `windows.test.ts`. `analyze.test.ts`'s `load()` reads `puzzles/fixtures/`. I ran two checks in the foreground:
   - `npm run check` exits 0 with 26 PASS: s01 to s25, plus `city-two-ways-round` from the schematic in `puzzles/`, which goes in M6.
   - The fit sweep (`npx vitest run --maxWorkers=2 tools/fit.test.ts -t "every puzzles/city"`) passed: "city sweep: 25 puzzles in 830 ms".

   Where the deleted ids still appear (string fixtures and comments only):
   - **String fixtures, fine:** `src/ui/maps.test.ts` (glob keys `../puzzles/city/09-shrine-circuit.city.json`, `01-a`, `02-b`, `locked/01-old`), `src/ui/progress.test.ts` (`01-first-light`, `03-not-enough-for-all`, `city-two-ways-round`), `src/ui/win.test.ts`, `src/ui/view3d.test.ts:7`, `src/ui/logic.test.ts:301`, `src/render3d/plan3d.test.ts:1927`, `src/render3d/tileslots.test.ts:466`, `src/render3d/lighting.test.ts:92-94` and `src/ui/assetgallerylogic.test.ts:56` (URL strings).
   - **Comments now stale:**
     - `src/ui/progress.ts:123-124` names "the pilots (`01-first-light` to `16-...`) and `city-two-ways-round`" as non-stage ids. The rule still holds, but no such city file is left.
     - `tests/playtest/playtest.test.ts:18` says "Pilots, city-two-ways-round and tb- puzzles are not counted". This is the playtester's, and the ticket defers it to the next release.
     - `tests/playtest/README.md:38-39` gives `-t "09-shrine-circuit"` as the example filter, which now matches no city puzzle. This is also the playtester's.
   - **Not this section's files:** these read the schematic panels in `puzzles/`, which M6 deletes: `src/render3d/styleguide.test.ts:581-586` (asserts `puzzles/01-first-light.json` and `09-shrine-circuit.json` exist), `src/render3d/look.test.ts:7`, `src/render3d/relight3d.test.ts:8` and `src/ui/maps.test.ts:2`. `src/core/citycircuit.ts:205`'s `from` example names a schematic that is still present. Met.
3. **The docs say it.** `puzzles/SCHEMA.md:216` now says `puzzles/city/` holds only series puzzles, that the pilots `01-...` to `16-...`, `city-two-ways-round` and `tb-two-clocks` were removed by 084 A6, with Josh's words exactly, and that `city-two-ways-round` lives on as a fixture in `puzzles/fixtures/`. `series-v1.md` and the design notes are not touched. Only that paragraph changed. Met.
4. **The Map menu.** This is a browser check and Josh's to make. From the code, the HUD's Map menu is built from the `puzzles/city/**/*.city.json` glob (`src/main.ts:37`, `src/ui/maps.ts`), so it can now list only the 25 series files. The stage select is unchanged.

The PR adds or rewrites 0 test cases.

## Rule conflicts and risks
- None found. No code, no locked puzzle, no fixture and no series file is touched.
- Risk for M6, not for this branch: the schematic readers listed under criterion 2 will need their own handling when the panels go.

## Must fix
none

## Could improve
1. `puzzles/SCHEMA.md:216`: the new clause follows "in number order;" and runs on with a colon. It would read more plainly as its own sentence: "`puzzles/city/` holds only series puzzles. The pilots ... were removed by 084 A6 (...)".
2. `puzzles/SCHEMA.md:209` ("The pilot is 6 x 6 seed 1") and `:215` ("01 to 16 were written before ticket 027") now describe files that are gone. They could be marked as history in a later docs pass. They are outside this ticket's one paragraph, so they are left alone here.
3. `src/ui/progress.ts:123-124`: the comment could name the stage rule without the deleted ids, in a later ticket for the `ui` owner. The playtest comment and README example wait for the playtester, as the ticket says.

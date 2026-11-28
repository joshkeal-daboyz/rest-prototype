ticket: 084-first-play (sections A5 and M2, one PR, #139)
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A5: no grid-simulator test reads `puzzles/city/city-two-ways-round`; P0 is read from `puzzles/fixtures/`, and check.test.ts's no-argument case names a series file instead of P0. M2: the grid-simulator's tests and tools stop reading the schematic panels in `puzzles/` (paths to `puzzles/fixtures/`, rule 8's feeds sweep kept on the fixtures, the Undo table on kept shapes, the ladder and D1-gate sweeps removed, fitrun's default `--out` and the usage lines updated). That is 5 rewritten cases in all.

## Does the branch do it?
Diff read against `origin/main` (a4ac9ae, the merge base). The local `main` is behind, so `git diff main...` shows unrelated files. The PR's own 12 files match the diff below. I ran the 9 changed test files with `--maxWorkers=2` and all 174 cases passed.

**A5**
1. P0 by its fixture path. Partly met. `tools/fit.test.ts` `P0_FILE`, `tools/analyze.test.ts` (the 081 N0 case, via `FIXTURES`) and `tools/check.test.ts` (`p0`) now read `puzzles/fixtures/city-two-ways-round.city.json`. fit.test.ts's note read (`P0_FILE.replace(...)`) lands on `puzzles/fixtures/city-two-ways-round.md`, as the criterion says. **`src/city/circuit/convert.test.ts` is not in the diff.** It still reads `puzzles/city/city-two-ways-round.city.json` (line 25), `puzzles/city-two-ways-round.md` (line 117) and `puzzles/city-two-ways-round.json` (line 120). The A5 commit's message says "P0 read from its fixture path in the convert and fit tests", but the commit (352f69f) touches only `tools/fit.test.ts`. A6 deletes the line-25 file and M6 the other two, so convert.test.ts would fail after either one.
2. The sweeps still pass. Met. The fit sweep in fit.test.ts is unedited and passes.
3. The no-argument list names a series file. Met. `check.test.ts` "criterion 6..." now asserts `toContain(series)` (`puzzles/city/s01-first-light.city.json`) and `not.toContain(p0)`. The CLI run on P0 by path and `PASS city-two-ways-round` keep their words. 1 rewritten.

**M2**
1. Paths. Partly met. Done in `grid.test.ts` (`PUZZLES`, which also covers `lamp-row.grid.json`), `battery.test.ts`, `culprit.test.ts`, `fuseload.test.ts`, `spring.test.ts` (both reads), `analyze.test.ts` (`load`), `check.test.ts` (`load`, the shrine copy), `fit.test.ts` (the schematic, line 229) and `sections.test.ts` (both reads). **`convert.test.ts`'s `city-two-ways-round.json` and `.md` reads are not moved** (the same lines as A5.1).
2. Rule 8 kept on the fixtures. **Not met.** `src/grid/feeds.test.ts` is not in the diff. Line 371 still sweeps `puzzles/`, and line 373 still asserts `toBeGreaterThan(50)`. The M2 commit message says "feeds sweep on fixtures, floor 10", but the commit (492078b) does not touch the file. After M6 the floor case fails and rule 8 of draft 5 (`tickets/rules-coverage.md`) loses its sweep.
3. The Undo equivalence on kept shapes. Met. The table in analyze.test.ts is now `11-the-small-fuse`, `16-behind-the-first` and `city-two-ways-round`, all read through `load` from `puzzles/fixtures/`. 3 rewritten.
4. Removed. Met. Both ladder cases are gone from analyze.test.ts (and the `readdirSync` import with them), and so is check.test.ts's "D1 in the gate" describe (and the `puzzlesWithBlocks` import).
5. The tools. Met in substance. `tools/check.ts` keeps `puzzlesWithBlocks`. `fitrun.ts`'s default `--out` is `join(PUZZLES_DIR, "city")`, so a fixture input writes to `puzzles/city/` and not to `puzzles/fixtures/city/`. analyze.ts's and check.ts's usage lines name `puzzles/city/<id>.city.json`.

**The builder's two notes**
- *fitrun's usage line names `<schematic>.json`, not `puzzles/city/<id>.city.json`.* Not a must-fix. The first form of `npm run fit` takes a schematic as input (`validatePuzzle` on a plain map), so writing `.city.json` there would print a wrong usage. The line's `--raise` form does name `puzzles/city/<id>.city.json`, and the new `--out` hint names the `puzzles/city/` default. The builder's reading is the right one, and the ticket's wording over-reaches for this one tool. Could-improve 1 asks the architect to align the words. It is not a branch change.
- *`--raise` still reads `puzzles/<from>.json`.* Not a must-fix here, and it does not break in M6 either. `raiseFile` (fitrun.ts lines 68 to 73) loads the schematic only when `city.from` is set and `existsSync(schematicPath)` holds. Otherwise it takes the moves from the note's check block and raises from the file's own numbers. The ticket says no series file has a `from`, and the pilots that have one go in A6. Once M6 empties `puzzles/`, the "raised from the schematic's numbers" path is dead code, not a crash. I did not run `--raise` after the deletion, so this rests on the code reading. Trimming it is could-improve 2, for M6's or a later ticket's cut. M2's files allow `fitrun.ts`, but its criteria do not ask for it.

**Test count.** 1 (A5.3) + 3 (M2.3) = 4 rewritten so far, and 5 once feeds.test.ts's case is rewritten. That is within the cap. Removed cases do not count.

**3D game.** No `src/grid/` or `src/city/circuit/` code is touched, only test paths. Nothing changes for the copy into the 3D game.

## Rule conflicts and risks
- No hard-rule break: no `src/grid/` code, no DOM, no new dependency, no `puzzles/` edit, and no Decided rule touched.
- Risk: A6 and M6 are cut to wait on A5 and M2. If this PR merges as it stands, A6 breaks `convert.test.ts` (and with it CI), M6 breaks it again, and M6 also breaks `feeds.test.ts`'s floor case.
- The two commit messages describe work that is not in their commits (convert.test.ts in A5, feeds.test.ts in M2). The edits were most likely made and never staged.

## Must fix
1. `src/city/circuit/convert.test.ts`: line 25 reads `puzzles/fixtures/city-two-ways-round.city.json`, and lines 117 and 120 read `puzzles/fixtures/city-two-ways-round.md` and `puzzles/fixtures/city-two-ways-round.json`. Path lines only (A5 criterion 1, M2 criterion 1). Effect: convert.test.ts survives A6 and M6.
2. `src/grid/feeds.test.ts`: the "every map in puzzles/ behaves as before on one feed" describe sweeps `puzzles/fixtures/`, keeps only schematic files (skips `.city.json`), and its "finds the maps" floor becomes `toBeGreaterThanOrEqual(10)` (M2 criterion 2, 1 rewritten). Effect: rule 8 keeps its sweep after M6, and the PR's count becomes 5 as the ticket says.

## Could improve
1. Ticket wording (for the architect, not this branch): M2 criterion 5's "usage lines ... name `puzzles/city/<id>.city.json`" should exempt fitrun's first form, whose input is a schematic. The branch's `<schematic>.json` is correct.
2. Once M6 has run, `raiseFile`'s schematic branch (fitrun.ts lines 68 to 69, 81 to 82) can never fire. A later cut can drop it, or point it at `puzzles/fixtures/`, along with the `from` wording in the file's top comment. It is harmless as it stands.
3. `tools/check.ts`'s top comment still says "With no arguments it checks every puzzle in puzzles/ whose note has a block". After M6 that list is empty, so "(none after 084 M6)" would read truer. This is optional.

## Round 2 (fix commit 86727b2)
The header above is round 2's. Round 1's body is kept as it was, and its "partly, must-fix 2" is superseded by this section.

Diff read against `origin/main` (merge base a4ac9ae). Both files are now in it, in commit 86727b2.

1. Round 1 must-fix 1, `src/city/circuit/convert.test.ts`. Done. Line 25 reads `puzzles/fixtures/city-two-ways-round.city.json`, line 117 `puzzles/fixtures/city-two-ways-round.md`, and line 120 `puzzles/fixtures/city-two-ways-round.json`. All three files exist in `puzzles/fixtures/`. Only the paths changed. A5 criterion 1 and M2 criterion 1 are now met. A grep of `src/grid/`, `src/city/circuit/` and `tools/` test files finds no other read of the panels or of `puzzles/city/city-two-ways-round`.
2. Round 1 must-fix 2, `src/grid/feeds.test.ts`. Done. The describe is now "every map in puzzles/fixtures/ behaves as before on one feed". It sweeps `puzzles/fixtures/`, filters to `.json` but not `.city.json` (12 files: the 10 numbered panels, `city-two-ways-round.json` and `lamp-row.grid.json`), and the floor is `toBeGreaterThanOrEqual(10)`. M2 criterion 2 is met, and rule 8 keeps its sweep after M6.

**Test count.** 5 rewritten (check.test.ts criterion 6, the 3 Undo table rows in analyze.test.ts, feeds.test.ts "finds the maps"), 0 added. Removed cases (the 2 ladder cases and the D1-gate describe) do not count. That is within the cap and matches the ticket.

**Run.** I ran the 11 changed test files with `--maxWorkers=2`. All 227 cases passed, and the slowest file was check.test.ts at about 10 s. It is not a new file.

No new rule conflicts. Round 1's could-improve items still stand, and none of them blocks.

## Must fix (round 2)
none

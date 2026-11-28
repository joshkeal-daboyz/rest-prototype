ticket: 084-m6-panels-out
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
084 M6: delete the 66 schematic panels at the top of `puzzles/`, with their notes and the ladder README. Keep `SCHEMA.md`, `series-v1.md`, `puzzles/city/` and `puzzles/fixtures/`. Reword SCHEMA.md's opening and its check-block examples for city puzzles. With it, the main session changes the listed lines in `CLAUDE.md`, the brief and the puzzle-designer's instructions, and checks the hook's locked path.

## Does the branch do it?
- **Criterion 1, deleted and kept: met.** `git diff --name-status origin/main...HEAD` deletes 133 files, all at the top of `puzzles/`. They are the 64 numbered `NN-*.json` files and their notes (128), plus `city-two-ways-round.json`/`.md`, `lamp-row.grid.json`/`.md` and `README.md`. That is exactly criterion 1's list. Only `SCHEMA.md`, `series-v1.md`, `city/` and `fixtures/` are left at the top of `puzzles/`. Nothing under `puzzles/city/`, `puzzles/fixtures/` or in `series-v1.md` appears in the diff. Every fixture M1 to M5 read is still in `puzzles/fixtures/` (06, 09, 10, 11, 12, 16, 20, 21, 49, 61, `city-two-ways-round` in both forms, `lamp-row`).
- **Criterion 2, nothing breaks: met.** CI is green (given). I grepped `src/`, `tools/` and `tests/` for paths to the top of `puzzles/`. Every file read goes through `puzzles/fixtures/` or `puzzles/city/`: `grid.test.ts`, `battery`, `culprit`, `fuseload`, `spring`, `feeds` (dir `puzzles/fixtures`), `convert.test.ts`, `circuitdraw.test.ts`, `core/load|check.test.ts`, and `tools/analyze|check|fit|sections.test.ts` (via `PUZZLES_DIR, "fixtures"`). The only leftovers are of the kinds the criterion allows:
  - a comment in `src/grid/blownlamps.test.ts:7` ("Inline copy of puzzles/19-why-it-blew.json")
  - a string key in `src/ui/maps.test.ts:28` (`"../puzzles/09-shrine-circuit.json"`, kept on purpose per M4)
  - a string in `tools/check.test.ts:163` (`noteFor("a/lamp-row.grid.json")`)

  Doc comments in `src/core/` name `puzzles/city/`. `tools/check.ts`'s `puzzlesWithBlocks()` still sweeps the top of `puzzles/`, which now holds no `.json`, so it returns empty, as M2 criterion 5 allows. The game's globs (`src/main.ts:37`, `src/render3d/title3d.ts:435`) read only `puzzles/city/`. `npm run check` exits 0 with 25 PASS (s01 to s25).
- **Criterion 3, SCHEMA.md: met.** The new opening paragraph says the schema is the plain map `src/grid/` plays, that the game loads city puzzles in `puzzles/city/` (*City puzzles*), and that schematic files remain only as fixtures in `puzzles/fixtures/`. It cites 084 M6 and Josh's "Remove them too". The old "A puzzle is one JSON file in `puzzles/`" became "(a fixture in `puzzles/fixtures/`, or a city file's converted map)". That edit was needed to make the opening true. The check-block section now names `puzzles/city/<id>.md` and `npm run check puzzles/city/<id>.city.json`. I found no other path under `SCHEMA.md` pointing at the top of `puzzles/`.
  - **The stale clause is not a must-fix.** On line 134 the builder left "because every `.json` in `puzzles/` is loaded as a map". That is no longer true: the loaders read only `*.city.json` under `puzzles/city/`, and the fixtures by name. But the criterion asks for the examples to change and adds "Nothing else in it changes". Leaving the clause follows the ticket's letter. It is the reason given for a convention that still holds (check blocks live in notes), not a rule a reader would act on wrongly. So it is could-improve 1, not a blocker.
- **Main session's commit (9eac19c) against the ticket's list and the cards: matches.**
  - `CLAUDE.md`:
    - Line 3 has the ticket's sentence word for word.
    - The puzzle loop (lines 49 and 51) uses `puzzles/city/<id>.city.json`, `puzzles/city/<id>.md`, `npm run analyze puzzles/city/<id>.city.json` and `puzzles/city/locked/`.
    - The locked rule reads "`puzzles/city/locked/` (and the old `puzzles/locked/`)", and the Hook paragraph names both paths. This goes past the ticket's "reads `puzzles/city/locked/`" in keeping the old path too, which is what Josh's "Guard both (Recommended)" card covers.
  - `docs/prototype-brief.md`:
    - The `puzzles/` and `puzzles/city/locked/` table rows match the ticket.
    - The street paragraph names `puzzles/fixtures/lamp-row.grid.json`.
    - Done-when has the proposed wording word for word, with Josh's "Proposed wording (Recommended)" cited on the first line.
  - `.claude/agents/puzzle-designer.md`: the description, the read list, "You own", the note heading and shape, and step 2 now use the `puzzles/city/` forms. The model is `puzzles/city/s01-first-light.city.json`, and the street model is `puzzles/fixtures/lamp-row.md`. Both files exist.
  - **The hook** blocks both locked paths. `check_write` now matches `(^|/)puzzles/(city/)?locked/` on the lower-cased, slash-normalised path. `check_shell`'s write pattern matches `puzzles/(city/)?locked/`. I fed the hook JSON on stdin. Deny came back for Write to `puzzles\city\locked\...` and to `puzzles\locked\...` (absolute and relative), for a mixed-case `D:/Rest-Prototype/Puzzles/City/Locked/x.json`, for `cp` into either folder, and for `>` into `puzzles\city\locked\`. Allow came back for a write to `puzzles\city\s01.city.json` and for `cp` into `puzzles/city/`. My own first probe command was blocked by the live hook for containing a locked path, which is one more sign the shell rule works.
- **Test count:** 0 added or rewritten, as the ticket's Count says. There are no new test files to run.

## Rule conflicts and risks
- None found. Nothing changed in `src/`, `tools/` or `tests/`. No dependency was added, no GDD Decided rule was touched, and nothing under `puzzles/locked/` or `puzzles/city/locked/` was touched. The builder's commit stays inside `puzzles/` top level and `SCHEMA.md`. The four main-session files are the ones on the ticket's "Main session" list, plus the hook, which the ticket gives the main session to check.
- A risk outside this ticket: `tools/check.ts`'s `puzzlesWithBlocks` still looks in `puzzles/locked/`, and `cityPuzzlesWithBlocks` does not look in `puzzles/city/locked/`. A future locked city copy would not be replayed by a bare `npm run check`. This is not M6's to fix (it is in `tools/`, which M6 must not touch), but it is worth a line in a later ticket.

## Must fix
none

## Could improve
1. `puzzles/SCHEMA.md` line 134: the reason "because every `.json` in `puzzles/` is loaded as a map" is stale. A truer wording would be "so the puzzle file stays the plain map the loaders and the fit sweep read". The ticket says "Nothing else in it changes", so this needs the main session's or Josh's nod as a small wording fix, or it can go in the next ticket that touches SCHEMA.md.
2. Later ticket, not this branch: make `tools/check.ts` replay notes for city puzzles in `puzzles/city/locked/`, and drop the empty top-of-`puzzles/` sweep once nothing needs it.

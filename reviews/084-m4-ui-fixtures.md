ticket: 084-m4-ui-fixtures
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
084 M4: `src/ui/maps.test.ts` imports the shrine panel from A3's `puzzles/fixtures/` copy instead of `puzzles/`, so M6 can delete the panels. The glob key string `"../puzzles/09-shrine-circuit.json"` stays as it is, because the case proves a schematic path is not listed. No cases are added or rewritten, and no other file changes.

## Does the branch do it?
- **Criterion 1 (import from the fixture).** Met. Line 2 is now `import shrine from "../../puzzles/fixtures/09-shrine-circuit.json";`. Line 28 still files it under `"../puzzles/09-shrine-circuit.json"`, as the ticket says. `git diff origin/main:puzzles/09-shrine-circuit.json origin/main:puzzles/fixtures/09-shrine-circuit.json` is empty, so the data the case sees is unchanged. `npx vitest run src/ui/maps.test.ts` gives 3 passed.
- **Count.** 0 cases added or rewritten. The diff changes one import line and no `it(` line.
- **Files.** Only `src/ui/maps.test.ts` changed, against origin/main.

## Rule conflicts and risks
none found. Nothing in `src/grid/` or `src/night/` changes, nothing is added to `package.json`, and no Decided rule is touched.

## Must fix
none

## Could improve
none

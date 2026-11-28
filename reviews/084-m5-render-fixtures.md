ticket: 084-m5-render-fixtures
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
084 M5 has two parts. First, `look.test.ts` and `relight3d.test.ts` read the shrine panel from `puzzles/fixtures/`. Second, the style guide's chapter 16 case keeps its check that the chapter names the three maps, and drops its check that each map exists as `puzzles/<id>.json`. That is one rewritten case. No code, no `overlay.test.ts` and no `docs/city-style/` change.

## Does the branch do it?
- **Criterion 1 (fixture paths).** Met. `src/render3d/look.test.ts:7` and `src/render3d/relight3d.test.ts:8` now read `puzzles/fixtures/09-shrine-circuit.json`. The fixture is byte-identical to the panel on origin/main (`git diff` between the two blobs is empty), so the existing cases run on the same map. Only the path changes.
- **Criterion 2 (chapter 16 case).** Met. In `src/render3d/styleguide.test.ts`, the case is renamed to "names each of the three maps". It keeps the `table(chapter(16), ["Map", "Why"])` equality against `MAPS` and drops the `existsSync(`puzzles/${id}.json`)` loop. `existsSync` is still used elsewhere in that file (lines 217 and 244), so the import does not go unused.
- **Count.** 1 rewritten, which matches the ticket.
- **Files.** Only the three test files the ticket lists changed. `overlay.test.ts` and `docs/city-style/` are untouched, and no code changes.
- **Run.** `npx vitest run --maxWorkers=2` on the three files gives 60 passed and 1 skipped. The skip is a case that was already skipped and is not touched by this branch. `styleguide.test.ts` takes 1.6 s, which is an existing file and under the 2 s line.

## Rule conflicts and risks
none found. Nothing in `src/grid/` or `src/night/` changes, nothing is added to `package.json`, and no Decided rule is touched.

## Must fix
none

## Could improve
none

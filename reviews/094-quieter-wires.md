ticket: 094-quieter-wires
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Remove the live spark crackle that plays while a damaged cable carries current (scheduler, recipe, constant, layer flag, player method and engine calls), and lower the mains hum by 6 dB (`HUM_DB` -30 to -36), with every other sound number unchanged. Two tests rewritten to read `HUM_DB`, the crackle tests removed, no new cases.

## Does the branch do it?
1. **The crackle is gone.** `crackleTick` and `CRACKLE_DB` are deleted from `src/audio/recipes.ts`; `Crackle`, `CRACKLE_MAX_PER_COLLECT` and `Layers.crackleOn` from `src/audio/layers.ts`; `Player.crackle` and its imports from `src/audio/shell.ts` (and `crackleOn` from the `stopAll` layer literal); `CRACKLE_HORIZON`, the `Crackle` instance, its `collect`/`player.crackle` call and its `reset()` in `silence` from `src/audio/engine.ts`. The branch also deletes `crackleCue()` from `src/audio/cues.ts`, which the ticket did not name but which would not compile without `R.crackleTick`; it is inside `src/audio/`. A grep of `src/` finds no `crackle*` reference left in code, and nothing in non-test `src/audio/` reads `view.sparking` (the remaining hits are test view builders, one of them in the "never throws" test). Met; no test, as the ticket says.
2. **The hum is quieter.** `HUM_DB = -36` in `recipes.ts`. `layersFor` is untouched for the hum, so it still is `dbToGain(HUM_DB) * sqrt(f)` and still goes through the duck (the engine test reads the hum gain node after master and duck). The two rewritten cases: `layers.test.ts` "is HUM_DB times sqrt of the highest load fraction, capped at 1" (and the no-limit case's literal) and `engine.test.ts` "layers: the hum rises with load" now read `dbToGain(HUM_DB)`. Met.
3. **Nothing else moves.** The snapshot diff in `src/audio/__snapshots__/notSoftened.test.ts.snap` is exactly: `CRACKLE_DB` removed from `constants`, `HUM_DB` -30 to -36, and the `crackleTick` snapshot removed. Flicker, whine, beat, chime, cue ceiling, blow and Relight entries are byte-identical. Met.
4. **Browser:** Josh's to play; nothing in the code stands in the way (the city view's sparks are not touched).

Test count against main: 0 added, 2 rewritten, 7 removed (3 in `describe("crackle")`, 3 in the 033 gap block counting the `it.each` once, 2 in the engine 033 block; neither engine case guarded the beat, since they passed no `timeSeconds`). Well under 15. Ran `npx vitest run --maxWorkers=2` on `layers`, `engine`, `notSoftened` and `tuningScan` tests: 4 files, 59 tests, all pass, 1.5 s.

`src/core/audio.ts` carries the two comment-only lines the ticket's Interfaces section specifies, word for word.

## Rule conflicts and risks
- none found. No change to `src/grid/` or `src/night/`, no new dependency, no Decided rule touched: "damaged cables spark when live" stays a visual rule served by the city view, and `SoundView.sparking` stays in the contract.

## Must fix
none

## Could improve
1. `src/audio/layers.ts` line 3 still imports `mulberry32` from `./noise`; its only user was `Crackle`. Drop the import (the typecheck does not flag unused imports here, so it will linger otherwise).

ticket: 098a-quiet-batteries
assessment: partly
must-fix: 2

## What the ticket asked for, as I understood it
Section A of ticket 098: remove the battery's charge whine layer and its release sound (the thump and the held whine with its run-out sag) from `src/audio/`, keeping the stop-early down-click and the full tick, with one new engine test and a few rewritten ones. Criterion 1 and 2 list the names to delete.

## Does the branch do it?
- **A1, no charge whine.** Done in behaviour. `shell.ts` no longer builds `whineOsc` / `whineGain`, `setLayers` and `stopAll` no longer touch them, the shell's header comment is updated, `Layers` loses `whineOn`, `whineHz`, `whine` (`layers.ts`), and `WHINE_LOW_HZ` / `WHINE_HIGH_HZ` are gone from `recipes.ts`. **But `WHINE_DB` is still exported at `src/audio/recipes.ts:15`.** The criterion names it, and nothing reads it now (grep over `src/`, `tests/`, `tools/`). The test is criterion 3's engine case. See Must fix 1.
- **A2, no release sound.** `cuesFor("battery:released")` falls to the default `[]` (`cues.ts`), `battery:released` is out of `SUBSCRIBED` (`engine.ts:34-38`), and `batteryRelease`, `batteryWhine`, `BATTERY_WHINE_HZ`, `BATTERY_RUNOUT_HZ` and `BATTERY_RUNOUT_FADE` are removed. Ran out gives `[]`. Stopped gives one `battery:flat:stopped` cue with `batteryCutOff()` and no `stop`. The rewritten `cues.test.ts` case "battery:released and a run-out are silent; stopping early plays only the down-click, holding nothing" checks all three, as the ticket asked. **But `batteryWhineKey` is still exported at `src/audio/cues.ts:85`.** The ticket says it goes "if nothing else uses it", and nothing does now. See Must fix 2.
- **A3, nothing else changes, the engine stays quiet.** The new `engine.test.ts` case "a charging battery, a release and a run-out make no oscillator or buffer source" follows the ticket's wording. On `main` its release step would build the thump's oscillator and noise source, so the case fails when the release sound comes back. The full tick and the off click are untouched: `fullTick` in `layers.ts`, `batteryCutOff` pinned in `notSoftened`. The hum-gain index `gain[2]` (master, duck, hum) is still right, because the whine's gain was built after the hum's. `notSoftened` pruned only the `batteryRelease` / `batteryWhine` entries and the three `WHINE_*` constants; every other pin in the snapshot is unchanged.
- **A4, Josh hears it.** This one is for the browser. It is not judged here.
- **Tests.** I ran the six touched files with 2 workers: 87 pass, 2.1 s. In added lines the diff has 4 `it(` cases: 1 new and 3 rewritten titles (cues, engine "layers: ...", tuningShell). Counting the changed lines in "no cue peaks above -8 dBFS" makes 4 rewritten. That is one over the ticket's estimate of "at most 3", which did not list the `tuningShell` title. It is far under the policy's 15. Four whine cases were removed, the three in `layers.test.ts` and the held-whine case in `engine.test.ts`, as the ticket listed.
- **Files.** Only `src/audio/` and the ticket. Nothing in `src/core/`, `src/grid/`, `src/render3d/`, the `music*` files or `uiClickCue`.

## Rule conflicts and risks
- None found. No `src/grid/` or `src/night/` change, no new dependency, and no GDD Decided rule touched. The grid still emits `battery:released`; audio just no longer subscribes.
- The playtest traces lose the `battery:released`, `battery:whine:*` and `battery:flat:ranout` cues, as the ticket expects until the next release.

## Must fix
1. `src/audio/recipes.ts:15`: remove `export const WHINE_DB = -34;`. Criterion A1 names it for removal, and nothing reads it. After this, no charge-whine constant is left.
2. `src/audio/cues.ts:85-87`: remove `batteryWhineKey`. Criterion A2 says it goes if nothing else uses it, and nothing in `src/` or `tests/` does now.

## Could improve
1. `BATTERY_STOP_FADE` (`recipes.ts:131`) is now unused too, since the stopped cue has no `stop`. The ticket doesn't name it, so removing it is optional. It is the same kind of dead export as the two above.
2. Stale comments still mention the charge whine: `src/audio/mixer.ts:20` ("the hum and charge whine are ducked"), `src/audio/types.ts:55`, and the `mixer.test.ts:158` title ("the hum and whine duck"). The `src/core/audio.ts:42` comment is outside this section's folder; leave it, or note it for a later cut.
3. The new engine case only catches the release side. Before this branch the charge whine was an always-running oscillator built at unlock, so a charging frame never created a new node, and the "same count" check would have passed on `main` for that part. The `Layers` type losing its whine fields guards the layer at typecheck, so this is not a blocker. A check that no oscillator at a whine pitch exists after unlock would make the case fail on `main` for the charging part too.

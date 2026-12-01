ticket: 098a-quiet-batteries
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section A of ticket 098: remove the battery's charge whine layer and its release sound (the thump and the held whine with its run-out sag) from `src/audio/`. The stop-early down-click and the full tick stay. The ticket asks for one new engine test and a few rewritten ones, and criteria 1 and 2 list the names to delete.

## Does the branch do it?
This is round 2. Round 1 had two must-fix items, both dead exports the ticket named. The fix commit 389e96d removes both, and it also takes round 1's first two could-improve items.

- **A1, no charge whine.** `WHINE_DB` is now gone from `recipes.ts` (round 1 must-fix 1). The shell's whine oscillator and gain, `Layers`' `whineOn` / `whineHz` / `whine`, and `WHINE_LOW_HZ` / `WHINE_HIGH_HZ` were already removed in round 1. I grepped `src/`, `tests/` and `tools/` for `WHINE`, `whine`, `batteryWhine`, `batteryRelease`, `BATTERY_RUNOUT` and `BATTERY_STOP_FADE`. The only hit is one comment at `src/core/audio.ts:42`, which is outside this section's folder. Criterion 3's engine case is the test for this one.
- **A2, no release sound.** `batteryWhineKey` is removed from `cues.ts` (round 1 must-fix 2). `cuesFor("battery:released")` gives `[]` and `battery:released` is out of `SUBSCRIBED`. A run-out gives `[]`, and stopping early gives one `batteryCutOff()` cue with no `stop`. All three are pinned by the rewritten `cues.test.ts` case "battery:released and a run-out are silent; stopping early plays only the down-click, holding nothing". `BATTERY_STOP_FADE` was dead once the stopped cue held nothing, and it is also removed (round 1 could-improve 1).
- **A3, nothing else changes, the engine stays quiet.** The `engine.test.ts` case "a charging battery, a release and a run-out make no oscillator or buffer source" is unchanged since round 1, and it fails on `main` at the release step. The full tick and the off click are untouched.
- **A4, Josh hears it.** This is checked in the browser, so it is not judged here.
- **Tests.** I ran the seven touched audio test files with 2 workers: 109 passed in 2.6 s. Against `main`, the diff adds 5 `it(` lines: 1 new case and 4 rewritten titles. Counting the edited "no cue peaks above -8 dBFS" case makes 5 rewritten. The new rewrite is the `mixer.test.ts` ducking title, which only lost "and whine". That is a little over the ticket's "at most 3" estimate and far under the policy's 15.
- **Files.** Only `src/audio/`, the ticket and this review.

## Rule conflicts and risks
- None found. No `src/grid/` or `src/night/` change, no new dependency, and no GDD Decided rule touched.
- The playtest traces lose the battery release, whine and run-out cues, as the ticket expects until the next release.

## Must fix
none

## Could improve
1. `src/core/audio.ts:42` still lists "charge whine" among the continuous sounds. It is outside section A's folder, so leave it here and note it for a later cut.
2. Round 1 could-improve 3 still stands. The engine case only fails on `main` for the release step. The charge whine part is guarded by the `Layers` type at typecheck, not by this test. This is optional.

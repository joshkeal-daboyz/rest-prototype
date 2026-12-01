# 094 · No crackle from damaged wires, a quieter hum

owner: sound (`src/audio/` only)
status: approved. G1: Josh, 1 Dec 2026, on a card: "Approve (Recommended)". Q1: "6 dB, about half (Recommended)".
branch: ticket/094-quieter-wires

## Josh's words (1 Dec 2026, in chat)
> "Remove the clicking sound from the damaged wires. Reduce the volume of the electric drone."

## Josh's answer (1 Dec 2026, on a card, relayed by the main session)
- **Q1, the hum cut:** "6 dB, about half (Recommended)". `HUM_DB` goes from -30 to -36.

## What the two sounds are (read 1 Dec 2026 on `main` 7011aaa)
- **The click: the live spark crackle.** While `SoundView.sparking` is non-empty (a readable damaged cable carries current), `layersFor` sets `crackleOn` (`layers.ts`), the `Crackle` scheduler hands out 4 to 9 ticks a second, and `Player.crackle` plays each as `crackleTick()` (`recipes.ts`: 6 ms of high-passed noise at `CRACKLE_DB = -24`). That is a steady clicking for as long as a broken wire is live, which matches "clicking sound from the damaged wires". It was ticket 019's "live spark crackle" row; ticket 033 capped its catch-up.
- **The drone: the mains hum.** A sine on A1 (54 Hz) and a triangle on A2 (108 Hz) through a 300 Hz lowpass, at `HUM_DB = -30` scaled by the highest feed's load (`layersFor`), on whenever any feed carries load. It is the only continuous electric tone in normal play.
- **Not changed, and why:**
  - **The beat** (ticket 032, `beatThump`, `BEAT_DB = -28`) is a soft thump once per `BEAT.period`, not a continuous drone. 032 turned "the drone" into it, but the hum stayed under it. Josh most likely means the hum; if after playing he means the beat, that is a re-cut (one number, `BEAT_DB`).
  - **The brownout flicker** (`FLICKER_DB`, a saw on A2) sounds only during a brownout. Unchanged.
  - **The fuse blow's run crackle and spark burst** are one-off event cues (`fuse:blown`), not the damaged-wire loop. Unchanged.

## Rules checked
- No Decided rule in the brief's "Rules carried over" asks for a sound. The Decided rule "Damaged cables spark when live" is a visual rule, and the city view already covers it: 081 FX2 (merged, #62) draws extreme sparks and warm crackle arcs at a live cut, only while current reaches it, and stops them at once on repair (`rules-coverage.md`, row "Signatures derivable from state"). So the sparking state keeps its cue with the crackle gone.
- Ticket 019's acceptance row "spark crackle on while `sparking` is non-empty" and 033's crackle cap are superseded by Josh's words above; this ticket removes their tests (below). `SoundView.sparking` stays in the contract (`GridState` has it). Two comments in `src/core/audio.ts` change with this ticket (see Interfaces).

## Goal
A damaged wire that is live no longer clicks: the player sees its sparks and arcs and hears nothing from it. The low electric hum under a powered circuit is 6 dB quieter (Q1), about half as loud, so it no longer sits on top of the game. Every other sound is as before.

## Acceptance criteria
One PR. Adds no new test case and rewrites 2; removes the crackle tests listed below.
1. [ ] **The crackle is gone.** `crackleTick`, `CRACKLE_DB`, the `Crackle` scheduler, `CRACKLE_MAX_PER_COLLECT`, `Layers.crackleOn` and `Player.crackle` are deleted, with their calls in `engine.ts` (and `CRACKLE_HORIZON`). Nothing in `src/audio/` reads `view.sparking` any more. **no test** (deleted code; typecheck fails on any stale reference)
2. [ ] **The hum is quieter.** `HUM_DB` goes from -30 to -36 (Josh, Q1: "6 dB, about half"). The hum still follows load as `dbToGain(HUM_DB) * sqrt(f)` and still goes through the duck; the beat's rule is unchanged. **test** (the 2 rewritten cases below read `HUM_DB` instead of a literal -30; the `notSoftened` snapshot is re-taken with the new value)
3. [ ] **Nothing else moves.** The flicker, whine, beat, cues, blow, Relight and chime numbers are unchanged: the re-taken `notSoftened` snapshot differs only in `HUM_DB` and the removed `CRACKLE_DB` / `crackleTick` entries. **test** (the existing snapshot; the builder names the diff lines in its reply)
4. [ ] Josh plays `city-two-ways-round` (`npm run dev`): the live cut sparks and arcs in silence; the hum under the powered circuit is quieter; the switch clicks, blow, beat and Relight sound as before. **browser**

**Tests to rewrite (2):** `layers.test.ts` "hum" case on load (`dbToGain(-30)` literals to `dbToGain(HUM_DB)`); `engine.test.ts` "layers: the hum rises with load, ..." (`Math.pow(10, -30 / 20)` to `dbToGain(HUM_DB)`).
**Tests to remove:** in `layers.test.ts`, the `describe("crackle")` and `describe("crackle after a time gap (ticket 033)")` blocks; in `engine.test.ts`, `describe("no crackle catch-up after a time gap (ticket 033)")` (if one of its cases also guards the beat after a gap, keep that case, renamed, and say so); the `crackleTick` entries in `notSoftened.test.ts` and `tuningScan.test.ts`, and the `crackleTick` snapshot.

## Files
- `src/audio/` only: `recipes.ts`, `layers.ts`, `engine.ts`, `shell.ts`, and the tests and snapshot named above.
- Nothing else. The two comment lines in `src/core/audio.ts` (Interfaces) are the architect's, put on this branch by the main session before the build.

## Interfaces
No new type or dependency. Two comment-only lines in `src/core/audio.ts`, to go on `ticket/094-quieter-wires` (from `origin/main`) before the build:
- In `SoundView`, the comment on `sparking`: `/** Line ids with a readable damaged cable (live sparking). */` becomes `/** Line ids with a readable damaged cable (live sparking). Since ticket 094 the sound plays nothing for it; the city view shows the sparks. */`
- In `SoundEngine`, the doc on `update`: `(hum, flicker, charge whine, spark crackle, beat).` becomes `(hum, flicker, charge whine, beat; the spark crackle was removed in ticket 094).`

## Open questions
None. G1 and Q1 were answered on cards, 1 Dec 2026 (above and in the status line).

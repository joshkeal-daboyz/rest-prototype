ticket: 089b-rising-chimes
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Section B: the Relight's sound takes the scenery buildings' ignition times beside the numbered ones and gives every building a chime. Numbered and scenery times merge in one 60 ms line, scenery-only chimes are 6 dB softer, the notes rise from E4 to A5 across the whole cascade, and the close lands at the last time in either list. Crowded chimes are turned down to stay under the cue ceiling, but none is dropped, "so every building is still heard".

This is round 2, reviewing 88d4846. Round 1 (d67901a on this branch) was "partly" with one must-fix: under the greedy lowering, a chime that started over three or four full ones was set to about -120 dB, so it was silent in practice.

## Does the branch do it?
- **B1, every building chimes.** Met, and unchanged since round 1. `relightCues(igniteAt, duration, sceneryAt = [])` in `src/audio/cues.ts` sorts both lists into one line and merges within `CHIME_MERGE`. A group holding any numbered lamp is named. A scenery-only group is `SCENERY_CHIME_DB` (-6) under on both voices. The bed and close are timed from the last group. With `sceneryAt` empty, the output is as before, and the unchanged case "makes a bed plus one chime per distinct ignition time..." passes. `engine.ts` passes the third argument through. Test: "every building chimes: scenery times join the line..." (the ticket's s25-shaped fixture).
- **B2, the notes rise to the end.** Met, and unchanged. `CHIME_SCALE` has the seven notes from `noteHz`, and `chimeStep` is `round(i*(S-1)/(n-1))`. Test: "with 1, 2, 5 or 12 chimes the notes never fall...".
- **B3, never a wall of noise.** Now met. The new code works in two passes:
  1. At each chime's start it collects the chimes ringing then (at their uncrowded levels) and computes the one shared factor `f` that brings their summed peaks to the ceiling.
  2. Every chime takes the smallest `f` over all the starts it rings through.

  At any start, every ringing chime has been cut by at most that start's `f`, so the sum stays at or under `target` and the ceiling holds by construction. A crowded run shares the cut, and no chime gets the remainder after the others. A chime that never overlaps another keeps its full level. Worst case: 12 named chimes all ringing at once would each be cut by about 10.5 dB. The ticket's measured worst real case is 5 within one ring, so the floor is not reached in practice. This is the first option I suggested in round 1.

  The ticket's sentence "a chime with nothing ringing keeps its level" is now read as "nothing ringing during its whole ring", because an earlier chime is lowered when later ones pile onto it. That is the reading round 1 asked for. It is within Q3's answer ("every building still chimes; one that starts over others is turned down just enough to stay under the loudness ceiling"), and it is the only way to keep the ticket's own "every building is still heard".
- **The test for B3** ("a chime starting over ringing ones is lowered...") was rewritten in place, not added. It keeps the 8-chime and ceiling checks. The old `chimes[0]` at full-level line is gone, because the first chime is now correctly lowered. The rewrite adds two audibility asserts:
  - every chime's first voice is within 12 dB of its uncrowded level on the 8-in-0.434 s fixture;
  - the same holds on five named chimes 0.15 s apart.

  Under round 1's code those values were about -148 and -142 dB, so the case would fail on the old code. It is a real test of the rule.
- **B4, the mixer still plays them all.** Met. The cues stay in the `"relight"` group, and the `beat.test.ts` budget case passes.
- **B5, browser.** Josh's check, after A and B are both in.
- **Folders and count.** The fix touches only `src/audio/cues.ts` and `src/audio/cues.test.ts`. The PR adds 3 cases and rewrites or removes 6 (justified in round 1: the two outside the ticket's list pinned the old five-note cycle B2 replaces). The total is 9, under 15. I ran the 4 changed test files: 90 passed in 1.8 s.

## Rule conflicts and risks
- No GDD Decided rule is involved. Nothing in `src/grid/` or `src/night/`, and no new dependency.
- The audibility floor is a property of the fixtures, not a hard clamp. A Relight with far more overlapping chimes than any stage has (about 30 named in one ring) would fall below 12 dB down, but it would still be audible and under the ceiling. That is not a blocker.

## Must fix
none

## Could improve
1. `CHIME_DB` and `chimeStep` are exports the ticket did not list (carried over from round 1). They are harmless; `chimeStep` could stay private.
2. The `target = ceiling * 0.999` margin and the `1e-9` epsilon in the ringing filter could each have a short comment.
3. The audibility line in the B3 test is long. Splitting it, with a named `floor` constant, would make the 12 dB rule easier to read.

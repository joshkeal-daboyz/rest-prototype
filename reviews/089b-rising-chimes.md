ticket: 089b-rising-chimes
assessment: partly
must-fix: 1

## What the ticket asked for, as I understood it
Section B: the Relight's sound takes the scenery buildings' ignition times beside the numbered ones and gives every building a chime: numbered and scenery merged in one 60 ms line, scenery-only chimes 6 dB softer, the notes rising from E4 to A5 across the whole cascade, the close at the last time in either list. Crowded chimes are turned down to stay under the cue ceiling, but none is dropped, "so every building is still heard".

## Does the branch do it?
- **B1, every building chimes.** Done. `relightCues(igniteAt, duration, sceneryAt = [])` in `src/audio/cues.ts` sorts both lists into one line and merges within `CHIME_MERGE` from each group's first time, as `chimeTimes` did. A group holding any numbered lamp is named; a scenery-only group is `SCENERY_CHIME_DB` (-6, exported from `recipes.ts`) under on both voices. The bed and close are timed from the last group. With `sceneryAt` empty, names (`relight:chime:i`), times and count are as before. The unchanged case "makes a bed plus one chime per distinct ignition time..." still passes. `engine.ts` passes the third argument through. Test: "every building chimes: scenery times join the line..." uses the s25-shaped fixture from the ticket and checks the five times, which chimes are named, the levels and the close at 2.65.
- **B2, the notes rise to the end.** Done. `CHIME_SCALE` is `CHIME_HZ` plus G5 and A5, from `noteHz`. `chimeStep(i, n)` is `round(i*(S-1)/(n-1))`, and one chime gets step 0. `relightChime(step, offsetDb)` keeps the fifth partner and `CHIME_PARTNER_DB`. Test: "with 1, 2, 5 or 12 chimes the notes never fall..." is the case the ticket specified.
- **B3, never a wall of noise.** Not met as the ticket states it. The level check holds: each chime is lowered so the chimes ringing at its start sum below the ceiling, and the case "a chime starting over ringing ones is lowered..." checks that on 8 ignitions within 0.434 s. But the lowering is greedy, and earlier chimes keep their full level. Three full chimes (about 0.111 linear each) plus a fourth trimmed to fit already reach `dbToGain(-8)`, about 0.398. So any later chime that starts while they ring gets `k = 0`, clamped to `1e-6`, and is scheduled at about -120 dB under its level. I ran a throwaway probe (deleted, nothing committed) on the ticket's own B3 fixture. First-voice levels: `0:-22.0 0.062:-28.0 0.124:-22.0 0.186:-28.0 0.248:-26.7 0.31:-148.0 0.372:-142.0 0.434:-148.0`. Three of the eight buildings are silent. Five named chimes at 0, 0.15, 0.3, 0.45 and 0.6 give `-22 -22 -22 -26.7 -142`. The cue is still in the list, so "8 chimes" passes, but the building is not heard. The ticket's measured table puts 5 chimes within one 0.7 s ring on s15 and s23, so the fifth there may be silent (may occur, not checked on those cities).
- **B4, the mixer still plays them all.** Met. The cues stay in the `"relight"` group and the existing `beat.test.ts` budget case passes.
- **B5, browser.** Josh's check, after A and B are both in.
- **Folders.** The builder's commit (24efae7) touches only `src/audio/`. The `src/core/audio.ts` change is the architect's cut commit, as the ticket says. No new dependency, and nothing in `src/grid/` or `src/night/`.
- **Test count and the 6 rewrites.** 3 cases added. 6 rewritten or removed:
  1. the cycle case in `cues.test.ts`, removed
  2. beat "[0] is exactly 031's chime voice", removed
  3. beat ceiling case, its note line
  4. the relightPins chime pin, rewritten to steps 0 and 2
  5. the relightPins `relightCues` pin, removed
  6. one line of the engine Relight case: `CHIME_HZ[1], [2]` became `CHIME_SCALE[3], [6]`, because the third chime of three is now A5

  Items 1 and 6 were not on the ticket's list, but both pinned the old five-note cycle that B2 replaces on purpose. They could not pass unchanged, and neither was weakened. I think the overrun is justified. The total is 9, under 15. `CHIME_HZ` is kept, so the `notSoftened` snapshot is untouched. The 4 test files I ran: 90 passed, 1.8 s.

## Rule conflicts and risks
- No GDD Decided rule is involved (the ticket says so; nothing takes input).
- B3's mechanism as worded ("lowered as far as needed", "a chime with nothing ringing keeps its level") pushed the builder toward a greedy pass. Taken literally, it cannot keep its own promise that every building is heard once four chimes overlap. The fix below stays within the ticket's words, because all the cues are known before any plays. If the builder reads it differently, this is a "reading 089 B3" for the pipeline designer, not something to settle in code.

## Must fix
1. **`src/audio/cues.ts`, `relightCues`: a crowded chime must stay audible.** Today a chime that starts over ringing chimes whose peaks already fill the ceiling gets about -120 dB, which in practice drops it. The whole Relight is scheduled in advance, so set the levels of each overlapping run together. For example, scale every chime by enough that the sum stays under `CUE_CEILING_DB` at every chime's start, sharing the cut rather than giving the leftover to the latest chime. Or set a floor, such as no chime more than about 12 dB under its unlowered level, and lower the earlier chimes in the run to make room. A chime with nothing ringing during its whole ring keeps its level. Extend the existing B3 case (a rewrite, not a new case) to also assert that every chime's first voice is above a stated floor relative to `CHIME_DB`, so the case fails on today's code. Expected effect: on the ticket's 8-in-0.43 s fixture all 8 chimes are clearly above silence and the summed peaks stay under the ceiling.

## Could improve
1. `CHIME_DB` and `chimeStep` are new exports the ticket did not list. They are harmless and used by the tests, but `chimeStep` could stay private.
2. The `target = ceiling * 0.999` margin and the `1e-9` epsilon in the ringing filter are magic numbers. A one-word comment would help, and the `1e-6` clamp goes away with the must-fix.

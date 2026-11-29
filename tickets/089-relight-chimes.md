# 089 · The Relight chimes for every building it lights

owner: ui (section A: `src/ui/relightcues.ts`, one line of `src/main.ts`), sound (section B: `src/audio/`)
status: approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"). Q1: "Softer chime (Recommended)". Q2: "Rise to the top (Recommended)". Q3: "Lower crowded chimes (Recommended)".
branch: ticket/089-relight-chimes (this cut). Builds: `ticket/089a-scenery-times` (A), `ticket/089b-rising-chimes` (B)

## Josh's words (29 Nov 2026, in chat)
> "Lets update the chime sound at the end to accommodate for all the buildings being lit along the lines during the completion animation."

## What the Relight does today (read 29 Nov 2026, on `main` 77d45bd)
- **The picture.** `planRelight` (`src/render3d/relightplan.ts`) times every lit lamp in the converted puzzle by its path distance from the feed: power starts moving at 0.25 s and reaches the farthest lamp at 2.65 s, and the Relight ends 0.6 s later (3.25 s on most stages). Its `lampOrder` holds **every** lit lamp: the puzzle's own (the numbered buildings) and the hidden lamps the conversion hangs on each scenery building on a live pole (081 S1). The windows of both kinds of building light at their lamp's time (`buildingGlow`, from `lampsOf`, which `sceneryLamps` joins, 081 S4), so on screen the buildings light one after another along the lines. Several scenery buildings can share one hidden lamp and light at the same moment. The buildings L1 lights because they back onto a numbered building light with that building's lamp.
- **084 L's bulbs** (the bulb at each scenery building's drop) read the grid state, not the Relight clock, so they are already lit when the Relight starts and do not take part in the cascade. Only the windows (and the drops' glow) cascade. This ticket does not change that.
- **The sound.** `main.ts` calls `relightCues(planRelight(...), ids, s.hidden)` (`src/ui/relightcues.ts`, 081 U3), which **drops the hidden lamps**, and hands the remaining times to `audio.relight(igniteAt, duration)`. `src/audio/cues.ts` merges times within `CHIME_MERGE` (60 ms) and plays one chime per group (a sine on `CHIME_HZ[i % 5]`, E4 G4 A4 C5 E5, with its quiet fifth), a bed under it, and the close chord (A3 + E4) **at the last numbered building's time**. U3's default (081 open question 11: "the scenery buildings light silently in the Relight; only the puzzle's own lamps chime, as before. The other choice is a soft, shared chime as each run's buildings light") is what Josh now overturns.
- **So Josh's reading.** On a stage with one numbered building, the Relight is one chime and the chord, while up to nine scenery buildings light before it in silence. s24 is the clearest case: one chime at 2.65 s, nine buildings lit silently from 0.51 s.

## Measured (29 Nov 2026, each stage's check solution replayed to the win on its own city; a scratch script, not a test)
| Stage | Numbered lamps lit | Scenery lamps lit (buildings) | Chimes after the 60 ms merge | Most chimes starting within 0.7 s | Ignitions |
| --- | --- | --- | --- | --- | --- |
| s04 | 1 | 1 | 2 | 1 | 1.80 to 2.65 s |
| s11 | 4 | 8 (22) | 10 | 4 | 0.63 to 2.65 s |
| s13 | 2 | 10 of 12 (34) | 11 | 4 | 0.31 to 2.62 s, closest pair 10 ms apart |
| s15 | 5 | 4 | 8 | 5 | 0.64 to 2.65 s |
| s23 | 4 | 6 | 9 | 5 | 0.84 to 2.65 s |
| s24 | 1 | 9 of 10 (16) | 9 | 4 | 0.51 to 2.65 s |
| s25 | 2 | 5 (17) | 7 | 4 | 0.67 to 2.65 s (the last is a scenery building) |

Across all 25 stages: at most 12 lamps light (s11, s13, s14), at most 11 chimes after the merge, at most 4 chimes start within any 0.25 s and at most 5 within a chime's 0.7 s ring. s25 is not the biggest Relight; s11, s13 and s14 are. A different winning configuration may light a few more scenery lamps (s13 has 12 in its file), so the design is sized for about 12.

**The crowding.** A chime is two voices at -22 and -30 dB, summing to about -19 dB. Five ringing at their peaks would sum to about -5 dB, over the -8 dB cue ceiling (`CUE_CEILING_DB`). In practice the envelopes are decaying by then, but the rule below (criterion B3) makes the ceiling hold anyway.

## Goal
When a stage is won, every building that lights in the Relight is heard lighting: a chime as each one's windows come on, numbered and scenery buildings alike, the notes climbing as the power runs out along the lines, and the closing chord when the last building lights. On s24 the player hears nine rising notes (ten buildings, two of them 30 ms apart) and the chord, not one. Buildings that light together share a note, and a crowded stretch (s15, s23) never piles up louder than one cue may be.

## Section A · ui: hand the scenery times to the sound. Branch `ticket/089a-scenery-times`, now
1. [ ] `relightCues` (`src/ui/relightcues.ts`) also returns `sceneryAt`: the ignition times of the hidden lamps in `lampOrder`, in order. `igniteAt` (the puzzle's own lamps) and `duration` are unchanged. A hidden id that is not a lamp is not in `lampOrder`, so it gets nothing. **test**: rewrite the one existing case in `src/ui/relightcues.test.ts` to expect `{ igniteAt: [1.5, 4], sceneryAt: [2.5], duration: 6 }`.
2. [ ] `src/main.ts` passes it on: `audio.relight(cues.igniteAt, cues.duration, cues.sceneryAt)`. **no test** (one line; B's browser check hears it).

**Count.** 1 case rewritten, none added. **Files.** `src/ui/relightcues.ts`, `src/ui/relightcues.test.ts`, the one call in `src/main.ts`. **Must not:** `src/audio/`, `src/render3d/`, `src/core/`, anything else in `main.ts`.

## Section B · sound: a chime per building, rising to the chord. Branch `ticket/089b-rising-chimes`, now (beside A)
Q1 to Q3 are answered as written in below (Josh, 29 Nov 2026, on a card: "Softer chime (Recommended)", "Rise to the top (Recommended)", "Lower crowded chimes (Recommended)").

1. [ ] **Every building chimes.** `relightCues(igniteAt, duration, sceneryAt = [])` in `src/audio/cues.ts` takes both lists. The times are merged in one sorted line with `CHIME_MERGE` as today, so buildings lighting within 60 ms share one chime. A chime whose group holds a numbered lamp is a **named** chime (today's levels); a group of scenery lamps only is a **scenery** chime, `SCENERY_CHIME_DB` (exported, -6) under it on both voices (Q1). The bed runs to, and the close chord (`relightClose()`, unchanged) lands at, the **last time in either list**. With `sceneryAt` empty, the times, names and count of the cues are exactly today's. `engine.ts`'s `relight` passes the third argument through. **test**: 1 case on a fixture shaped like s25 (named at 0.85 and 2.17, scenery at 0.67, 0.70, 1.11 and 2.65): five chimes at 0.67, 0.85, 1.11, 2.17 and 2.65 (0.70 merged into 0.67), the 0.85 and 2.17 chimes named and the other three scenery, and the close at 2.65.
2. [ ] **The notes rise to the end** (Q2). The chimes take their notes from `CHIME_SCALE` (exported), today's notes carried on up the same pentatonic set: E4 G4 A4 C5 E5 G5 A5, each from `noteHz` on the 432 grid. With `n` chimes, chime `i` takes step `round(i * (S - 1) / (n - 1))` of the `S` notes (one chime takes E4), so the notes never fall, the first is E4 and the last is always A5, just before the chord. The quiet fifth above each note stays (`CHIME_PARTNER_SEMITONES`, `CHIME_PARTNER_DB` unchanged). `relightChime`'s signature may change to take the note and the level. **test**: 1 case: for `n` of 1, 2, 5 and 12, the chimes' first-voice frequencies never fall, start at E4 and (for `n` > 1) end at A5, and every one is on `CHIME_SCALE`.
3. [ ] **Never a wall of noise** (Q3). A chime that starts while earlier chimes still ring (within their `duration`) is lowered, both voices together, as far as needed that the peaks of every chime voice ringing at its start, itself included, sum below `CUE_CEILING_DB`. A chime with nothing ringing keeps its level. No chime is dropped, so every building is still heard. **test**: 1 case: 8 ignitions inside 0.35 s (both kinds) give 8 chimes, and at each chime's start the summed peak gains of the chimes ringing then are below `dbToGain(CUE_CEILING_DB)`.
4. [ ] **The mixer still plays them all.** Relight cues stay in the `"relight"` group, never dropped for the voice budget or the rate limit. The existing case "with the budget full, every chime plays both voices" (`beat.test.ts`) covers it with its six chimes. **no test** of its own.
5. [ ] **Josh hears it.** `npm run dev`. `s24-hold-the-spring`: win it; nine rising notes, softer ones for the scenery buildings, as their windows light along the lines, then the chord on the last (Building 1). `s13-look-from-behind` (the most buildings, 34) and `s23-the-priests-list` (the most crowded): every building is heard and nothing is louder than a single chime was. `s01-first-light`: four notes, E4 to A5. Run it after A and B are both on `main` (or on one branch merging both). **browser**.

**Tests B may rewrite or remove** (they pin the 5-note cycle and the close at the last numbered lamp, which this ticket changes on purpose; rewrites count against B's 15):
- `src/audio/relightPins.test.ts`: "relightChime (with its quiet fifth) at index 0, 2 and 5 (cycles)" and "relightCues for [0.25, 0.25, 0.9, 2.65] over 3 s" (re-pin to the new output, or remove: criteria B1 to B3 replace them). The relightClose, relightBed and beatThump pins stay as they are.
- `src/audio/beat.test.ts`: "[0] is exactly 031's chime voice, for every index" (remove or rewrite for `CHIME_SCALE`), and in "each chime cue's summed peaks are below the ceiling; ..." the line on the notes (E4 G4 A4 becomes the rising set; the ceiling, bed and close lines stay).
- `src/audio/notSoftened.test.ts`'s `constants` snapshot, only if `CHIME_HZ` is removed or changed (a snapshot update, not a new case). Every other pinned recipe is unchanged.
- `src/audio/cues.test.ts`: "makes a bed plus one chime per distinct ignition time, and a close at the last chime" stays and must pass unchanged (no `sceneryAt`).

**Count.** 3 added (B1 to B3), at most 4 rewritten or removed. In `src/audio/cues.test.ts` (or `beat.test.ts`, where the chime cases are); no new file, no city. **Files.** `src/audio/` only (`cues.ts`, `recipes.ts`, `engine.ts`, their tests). **Must not:** `src/core/` (the signature is in), `src/ui/`, `src/main.ts`, `src/render3d/`, `tests/playtest/`. If B needs a number neither the events, `SoundView` nor the Relight times carry, the builder stops and reports.

## Order and pull requests
A and B are two PRs with two owners, and either can merge first: the third argument is optional, so B without A plays today's named chimes on the rising line with the chord at the last one, and A without B passes a list today's engine ignores. B's browser check needs both. Together they add 3 cases and rewrite at most 5.

**The playtest snapshots.** `tests/playtest/cues.ts` already hands every lit lamp (hidden ones too) to `relightCues` as `igniteAt` and prints cue names and times only, so its traces should not change. If they do, they go stale until the next release, which is expected.

## Files
This cut: `tickets/089-relight-chimes.md`, `src/core/audio.ts` (`SoundEngine.relight` gains `sceneryAt?`). Sections A and B as above.

## Interfaces
- **In core now (this cut):** `SoundEngine.relight(igniteAt: readonly number[], durationSeconds: number, sceneryAt?: readonly number[]): void` in `src/core/audio.ts`. Optional, so today's engine and every caller still type-check (`npx tsc --noEmit`, clean).
- **Added by A, in the ui's own file:** `relightCues(...)` returns `{ igniteAt: number[]; sceneryAt: number[]; duration: number }`.
- **Added by B, in the sound's own files:** `SCENERY_CHIME_DB`, `CHIME_SCALE` in `src/audio/recipes.ts`; `relightCues(igniteAt, duration, sceneryAt?)` in `src/audio/cues.ts`.
- No event, no `SoundView` field, no new dependency. The ticket enforces no Decided GDD rule (the Relight still can't be interrupted; nothing here takes input), so `tickets/rules-coverage.md` is unchanged.

## Open questions
None open. All four were answered on one card, 29 Nov 2026; Josh's answer follows each question.

1. **G1.** Question: "Approve ticket 089: every building that lights in the win's Relight gets a chime, rising to the closing chord on the last one (two small PRs, ui and sound)?" Header: "089 G1". Options:
   - "Approve (Recommended)": both sections start now, with the answers below.
   - "Change it first": the architect re-cuts from your note before anyone builds.
   - "Not now": the ticket waits; the Relight keeps its one chime per numbered building.
   **Answered** (Josh, 29 Nov 2026, on a card: "Approve (Recommended)").
2. **Q1.** Question: "In the Relight, how should a scenery building (one with no number, lit only because it hangs on a live line) sound when it lights?" Header: "089 scenery". Options:
   - "Softer chime (Recommended)": the same chime on the same rising line, 6 dB quieter than a numbered building's, so the goals still stand out.
   - "Same as numbered": every building chimes at one level; no difference between goals and scenery.
   - "Faint tick, no note": scenery gives a quiet high tick; only numbered buildings carry the notes.
   **Answered** (Josh, 29 Nov 2026, on a card: "Softer chime (Recommended)").
3. **Q2.** Question: "How should the Relight's chime notes move as the buildings light one after another?" Header: "089 notes". Options:
   - "Rise to the top (Recommended)": the notes climb E4 to A5 spread over the whole cascade, so every win ends on the top note, then the chord.
   - "One step per light": each chime one note up from E4, holding A5 once reached; small stages rise only a little.
   - "Keep today's cycle": E4 G4 A4 C5 E5 repeating, as now, just with more chimes.
   **Answered** (Josh, 29 Nov 2026, on a card: "Rise to the top (Recommended)").
4. **Q3.** Question: "When many buildings light close together in the Relight (s15 and s23 start five chimes within 0.7 s), what should happen?" Header: "089 crowding". Options:
   - "Lower crowded chimes (Recommended)": every building still chimes; one that starts over others is turned down just enough to stay under the loudness ceiling.
   - "Cap at four ringing": a fifth chime that would sound over four others is left out, so that building lights silently.
   - "Let them all ring": no limit; crowded stretches are louder than a single chime.
   **Answered** (Josh, 29 Nov 2026, on a card: "Lower crowded chimes (Recommended)").

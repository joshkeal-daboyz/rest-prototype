ticket: 095-ambient-music
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
Five ambient tracks (Noles' "Ambient Space" and Florian Stracker's four "Orbit" tracks) play as a shuffled, crossfading playlist. They stream from `<audio>` elements into the master, not the duck, and carry on unbroken through every stage. A two-line credit built from `MUSIC_CREDITS` sits bottom right of the main menu. Section S2 adds that the music starts at launch when the browser allows it. If the browser refuses, the music starts at the first click or key, with no warning and without marking the track as failed.

## Does the branch do it?
Sections A, S and U are unchanged since the last review, apart from the merge of `origin/main` (094, 096) and the two S2 edits below. Against `origin/main`, the PR touches only the ticket's files: `src/audio/`, `src/core/{music,audio,index}.ts`, `src/ui/{screens,logic,logic.test}.ts`, `index.html`, `src/main.ts`, and the ticket and review.

1. **Files (A).** Unchanged. There are five MP3s and `CREDITS.md`, at 96 kbps and about 23.6 MB, on Josh's card "96 kbps, ~24 MB (Recommended)" (commit 30ca145). Met on his recorded word.
2. **The order.** `nextTrack` / `crossfadePlan` are unchanged. They are covered by "the shuffle never repeats a track, reaches all five, and consecutive tracks overlap by exactly the crossfade". Met.
3. **Unlock and start.** S2 deliberately replaces the "nothing before the gesture" half of this criterion. The rest still holds: one source, then its gain, then the music gain, then `player.masterNode`; the fade-in ramp; and a second `setMusic(true)` opens nothing. The rewritten first engine case asserts all of these. Met.
4. **Stop.** Unchanged and covered by "setMusic(false) fades out, then pauses and releases every track...". Met.
5. **Never throws.** `fail()` is unchanged. A non-`NotAllowedError` rejection still goes there, because `refusedOrFail` delegates to it. Covered by "a track that errors is skipped with one warning...". Met.
6. **432 Hz exemption.** No synthesised notes were added. Met.
7. **Credit lines.** Unchanged. Covered by the `logic.test.ts` case "gives two lines with three links to the right pages, and no licence piece for Orbit". Met.
8. **Doesn't get in the menu's way.** Browser criterion. From the code it is unchanged since the last review.
9. **The call.** `src/main.ts` calls `audio.setMusic(true)` once at top level. Met.
10. **Josh plays it.** Browser criterion.
11. **Try at once.** In `src/audio/engine.ts`, `setMusic(true)` now calls `unlock()` when there is no context yet, music is configured and the engine is not disabled. `unlock` makes the context, calls `resume()`, and builds the playlist. The new `startMusic()` starts the playlist only when the context is `"running"`. It is called from three places: `unlock`, `setMusic`, and the resolved `resume()` promise. The test "setMusic(true) starts at once with no gesture when the context runs..." sets the fake to running, dispatches no gesture, and sees one element with `plays === 1` plus the fade-in ramp. One reading to note: the criterion says "starts the playlist (`play()` on the first track)". The branch does not call `play()` while the context is suspended. A suspended context would play to nobody, and criterion 12 treats a suspended context as a refusal anyway, so the outcome is the one the ticket asks for. Met.
12. **Refused quietly, then the first gesture.** In `src/audio/music.ts`, `refusedOrFail` treats a `NotAllowedError` as a refusal: it gives no warning and does not add the track to `failed`. It releases the slot, remembers the track in `retryId`, and sets `running = false`. `playFirst` then takes `retryId` first. On a suspended context, `resume()` either re-arms or leaves the constructor's `arm()` listeners in place, and the gesture's `unlock` leads to `resume`, then `startMusic`, then `start()`. The test "an autoplay refusal is not a failure: no warning, nothing sounds, and the first gesture plays the same track" covers this. It checks: no warn, the first element paused, and after `unlock()` a second element with the same URL that plays, still with no warn. This settles the last review's could-improve 1 for the launch case. Met.
13. **Effects unchanged.** `ready()` still requires a running context, so nothing sounds before the gesture while the context is suspended. Engines built without `createElement` / `musicUrls` never unlock early, so the existing engine tests run as before. `unlock` still warns and disables if `createContext` throws, and the call runs inside `guard("music")`. Met.
14. **Josh checks it.** Browser criterion. See the first risk below.

**Tests.** 6 cases added against `origin/main` (5 in `src/audio/music.test.ts`, 1 in `src/ui/logic.test.ts`). The PR rewrites none that exist on main. That is within the ticket's 7 and the cap of 15. I ran both files with `--maxWorkers=2`: 52 passed, and `music.test.ts` took 56 ms. Each case is named for its rule, and each would fail if its criterion broke. In particular, the refusal case would fail if the refusal warned or marked the track as failed.

## Rule conflicts and risks
- No hard-rule break. Nothing touches `src/grid/` or `src/night/`, there is no new dependency, and the files are within the ticket's lists. S2 touched only `engine.ts`, `music.ts` and `music.test.ts`, inside its `src/audio/`-only scope.
- Criterion 14 says "with no warnings in the console". The engine itself warns nothing on a refusal. But Chrome logs its own console message, "The AudioContext was not allowed to start...", when a context is created or resumed before a gesture. That message comes with trying at launch, which the ticket asks for, and no code here can suppress it. Josh should know that this is expected when he checks a fresh tab. Not checked in a browser.
- A `NotAllowedError` after the first gesture now stops the music for good. The gesture listeners are disarmed by then, `refusedOrFail` sets `running = false`, and nothing calls `start()` again. This is worst when the refused slot is the incoming track of a crossfade, which `crossfadeTo` has already made `current`: the old track fades out and the playlist goes quiet. Before S2 that track would have been skipped. Desktop browsers should not refuse after a gesture. Some mobile browsers may refuse a new element's `play()` outside a gesture. May occur, not checked.
- Section A's numbers in the ticket (160 kbps, under 20 MB) still differ from what shipped (96 kbps, about 23.6 MB), which Josh approved on a card.

## Must fix
none

## Could improve
1. `src/audio/music.ts` `refusedOrFail` / `src/audio/engine.ts`: when a refusal stops the playlist after the first gesture, have the engine re-arm the gesture listeners, for example when `music.playing` goes false while `musicWanted` is still true. The next click or key would then restart the music, as criterion 12 does at launch. Alternatively, treat a refused incoming crossfade track as a skip to the next pick rather than a stop.
2. `src/audio/music.ts` `fail()` → `playFirst()`: carried over from the last review. When the incoming track of a crossfade fails, the replacement opens at gain 1 while the old track is still fading out. Starting it at 0 and ramping it over the rest of the overlap would avoid the brief jump in level.
3. `index.html`: carried over. Three style rules (`.menu-credit`, `.menu-credit-line`, `.menu-credit a`) where the ticket allowed one. Harmless.
4. `tickets/095-ambient-music.md`: carried over. Bring section A's text in line with Josh's card (96 kbps, about 24 MB), and correct Ambient Space's source path in the record, when the ticket is marked done.

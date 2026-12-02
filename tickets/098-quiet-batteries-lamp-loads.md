# 098 · The battery's charging and release sounds are gone, and every lamp shows its load

owner: sound (section A: `src/audio/`), renderer (section B: `src/render3d/`)
status: done. Merged 1 Dec 2026 as #199 (B) and #200 (A), Josh: "Merge both". Approved (G1, Josh, 1 Dec 2026, on a card: "Approve (Recommended)"). Q1: "Every bulb (Recommended)". Q2: "Always, like fuses (Recommended)". Q3: "Keep both (Recommended)".
branch: ticket/098-quiet-batteries-lamp-loads (this cut). Builds: `ticket/098a-quiet-batteries` (A), `ticket/098b-lamp-loads` (B)

## Josh's words (1 Dec 2026, in chat)
> "Remove the battery charging and battery on sounds. They are too harsh. Additionally. Add a number beside each lamp to showcase the power consumption. The number style should be identical to the numbers that are seen beside the puzzle components."

## Josh's answers (1 Dec 2026, on one card, relayed by the main session)
- **G1 (start; asked as "094 G1", renumbered 098 after 094 to 097 merged on main the same day):** "Approve (Recommended)".
- **Q1, scenery bulbs' numbers:** "Every bulb (Recommended)". B2 is built as written.
- **Q2, when lamp numbers show:** "Always, like fuses (Recommended)". B1 is built as written.
- **Q3, the off click and the full tick:** "Keep both (Recommended)". A2 and A3 are built as written.

## What the game does today (read 1 Dec 2026, on `main` 04777d1; re-checked 1 Dec 2026 on `main` 158cc15, after 094 to 097 merged: none of them touched the battery sounds, the overlay labels or the files named here beyond what is noted below)

**The battery sounds** (all in `src/audio/`; the grid emits `battery:released` and `battery:flat` from `src/grid/grid.ts`, and `SoundView.batteries` carries each battery's `charging` every frame):
- **Charging: the charge whine.** A continuous layer. `layersFor` (`layers.ts`) sets `whineOn`, `whineHz` (rising from `WHINE_LOW_HZ` D#5 to `WHINE_HIGH_HZ` F6 with charge / capacity) and `whine` (`WHINE_DB`, -34) while any battery in the view has `charging: true`. `Player` (`shell.ts`, "// Charge whine.") keeps one always-running sine oscillator (`whineOsc`, `whineGain`) and `setLayers` ramps it to those values. It sounds the whole time a battery fills.
- **On: the release.** `cuesFor("battery:released")` (`cues.ts`) plays two cues: `battery:released` (`batteryRelease()`, a triangle glide G#3 to D#5 plus a noise burst, -18 dB) and, 0.25 s later, the held `battery:whine:<id>` (`batteryWhine()`, a sine on `BATTERY_WHINE_HZ` A#6 with a 4 Hz wobble, -36 dB, keyed by `batteryWhineKey`), which rings until `battery:flat`.
- **Off and run-out** (`cuesFor("battery:flat")`): stopped early, `battery:flat:stopped` plays `batteryCutOff()` (a 60 ms square down-click) and cuts the held whine; run out, `battery:flat:ranout` plays no voice and only sags the held whine to `BATTERY_RUNOUT_HZ` over `BATTERY_RUNOUT_FADE`.
- **Full:** `layersFor`'s `fullTick` fires on the one frame a battery's charge reaches its capacity; `engine.ts` plays `fullTickCue()` (`fullTick()`, a 25 ms G#6 sine tick, -24 dB).

So "the battery charging sound" is the charge whine layer, and "the battery on sound" is the release cue and the held whine it starts. The run-out sag only bends that held whine, so it goes with it. The off click and the full tick are neither; they stay (Q3, Josh: "Keep both (Recommended)").

**The numbers beside the components** (081 V3, 084 TI2):
- `overlayLabels(icons, breaks, preview, state, ratings, relighting, hover)` (`src/render3d/overlay.ts`) makes one `OverlayLabel` per number: a fuse box "`<fuseLoad>` of `<rating>`", a feed "`<load>` of `<capacity>`" (both always, the Relight too), the preview's signed change by breakers, switches and readable breaks, a battery's "`N` s", a timed breaker's clock number. Each stands at `x = icon.x + icon.size / 2 + OVERLAY_LABEL_GAP`, `y = icon.y` (left-middle). A lamp icon gets nothing.
- `paintOverlay` (`src/render3d/cityview.ts`) draws every label with `drawOverlayLabel(c, text, x, y, red, clock)` (`src/render3d/glyphs.ts`): `FONT` (12px system-ui), left / middle, a 3 px round-joined halo in `LABEL_HALO`, the text in `LABEL_INK` (`ALARM` when red). That helper is the style Josh means; the tips box draws its number tokens with it too (`tipicon.ts`).
- `cityview.ts` builds `ratings` once per puzzle from `puzzle.nodes` (around line 1191) and calls `overlayLabels` each frame (around line 1821).

**A lamp's power consumption** is its `load` (`GridNode.load`, `src/core/schema.ts`, default 1; the brief's first prototype drew "lamps as circles with their **load**"). It never changes in play, and the renderer already holds it: `converted.puzzle.nodes`, the same list `ratings` is built from. Nothing new needs to cross a folder. The file lamps (the numbered buildings and any lamp on a post or pole) are `OverlayIcon`s of type `lamp`. The scenery buildings' bulbs (084 L, `overlaySceneryIcons`, an `OverlaySceneryIcon` per building) are not icons and get no number today; each such building draws `SCENERY_BUILDING_LOAD` (1) on its feed (081 S1), and its hidden lamp's `load` is that times the buildings sharing it.

**What 094 to 097 changed around this ticket (on `main` 158cc15).** Every battery function, constant, cue and test named here is still as described, and `src/render3d/` and `src/core/citycircuit.ts` did not change.
- **094 (quieter wires):** removed the spark crackle (`Crackle`, `crackleTick`, `CRACKLE_DB`, `Layers.crackleOn`, the shell's `crackle`) and lowered `HUM_DB` to -36. The layers and engine tests now read `HUM_DB` and `dbToGain` from `recipes.ts`, so section A keeps those imports when it drops the `BATTERY_*` ones from `engine.test.ts`.
- **095 (ambient music):** the music joins `Player.masterNode` through a media element source (`music.ts`), so it creates no oscillator or buffer source, and criterion A3's node count still holds with the music on.
- **097 (button clicks):** added `uiClickCue` (`playClick`'s tick under `ui:click`), which this ticket leaves alone.

## Goal
Releasing a battery, and charging one, make no sound: no rising whine while it fills, no thump and no high whine when it is turned on. Every other sound plays as before. In play, every lamp's icon has a number beside it, the load it draws when lit, drawn exactly like the "2 of 4" by a fuse box: same font, size, halo, colour and gap. The player can add the lamps' numbers up against the power source's "x of y".

## Section A · sound: the charge whine and the release are silent. Branch `ticket/098a-quiet-batteries`, PR 1
1. [ ] **No charge whine.** No battery state makes a sound while charging. Remove the layer: the shell's charge whine oscillator and gain, `Layers`' `whineOn`, `whineHz` and `whine`, and `WHINE_DB`, `WHINE_LOW_HZ`, `WHINE_HIGH_HZ` in `recipes.ts`. `stopAll` and the duck no longer touch it. **test** (criterion 3's case).
2. [ ] **No release sound.** `cuesFor("battery:released", ...)` returns `[]`, and `battery:released` leaves `SUBSCRIBED` in `engine.ts`. `batteryRelease`, `batteryWhine`, `BATTERY_WHINE_HZ`, `BATTERY_RUNOUT_HZ` and `BATTERY_RUNOUT_FADE` are removed. A battery that runs out (`battery:flat`, `stopped: false`) makes no cue. Stopped early (`stopped: true`), it plays `batteryCutOff()` as today, with no `stop` (nothing is held). `batteryWhineKey` goes if nothing else uses it. The engine's hold / stop machinery may stay unused; don't rework it. **test**: rewrite `cues.test.ts` "battery:flat stopped (down-click, whine cut at once) differs from ran out (whine sags over 400 ms)" into one case: `battery:released` gives `[]`, ran out gives `[]`, stopped gives one cue whose voices are `batteryCutOff()`'s.
3. [ ] **Nothing else changes, and the engine stays quiet.** In `engine.test.ts`, one case: after unlock, a frame whose view has a charging battery, then `battery:released` and `battery:flat` (ran out), creates no oscillator or buffer source (`fake.all("osc")` and `fake.all("buffersource")` have the same length before and after). The full tick (`fullTick`, `layersFor`'s `fullTick`) and the off click are unchanged (Q3: "Keep both (Recommended)"). **test** (1 added).
4. [ ] **Josh hears it.** `npm run dev`, `s19-the-cell` (a battery; `s21`, `s24` and `s25` have one too): charging is silent, clicking the battery on is silent, the off click and every other sound are as before. **browser**.

**Tests A removes or rewrites** (they pin the sounds this ticket removes on purpose):
- `src/audio/cues.test.ts`: "battery:released is a thump plus a held whine keyed to the node" (remove; criterion 2's rewrite covers it); "battery:flat stopped ... differs from ran out ..." (rewritten as criterion 2's case); in "no cue peaks above -8 dBFS", drop the `battery:released` line (a rewrite).
- `src/audio/engine.test.ts`: "a held battery whine starts after the release thump and stops with battery:flat" (remove), and the `BATTERY_*` imports. "layers: the hum rises with load, the whine follows charging, ducking follows the pop" asserts nothing on the whine; its title may lose "the whine follows charging" (a rewrite) and its index of the hum gain (`gain[2]`) must still be right once the whine's gain node is gone.
- `src/audio/layers.test.ts`: the three charge whine cases in `describe("charge whine")` (remove); the two full tick cases stay (move them to a `describe("full tick")`), and the `WHINE_*` imports go.
- `src/audio/notSoftened.test.ts`: the `batteryRelease` and `batteryWhine` entries, and `WHINE_DB`, `WHINE_LOW_HZ`, `WHINE_HIGH_HZ` in `constants` (prune the snapshot with `-u` on that file only; the other pins must not change).
- `src/audio/tuningScan.test.ts`: the `batteryRelease`, `batteryWhine`, `BATTERY_WHINE_HZ` and `BATTERY_RUNOUT_HZ` entries.

**Count.** 1 added, at most 3 rewritten; about 7 removed. **Files.** `src/audio/` only. **Must not:** `src/core/` (`SoundView.batteries` stays: the full tick reads it), `src/grid/` (the events still fire), `src/audio/music.ts`, `musicUrls.ts` and `src/audio/music/` (095's), `uiClickCue` (097's), `src/main.ts`, `src/render3d/`, `tests/playtest/`.

## Section B · renderer: a number by every lamp. Branch `ticket/098b-lamp-loads`, PR 2
1. [ ] **A lamp's number.** `overlayLabels` takes the lamps' loads as a new last parameter, `loads: ReadonlyMap<string, number> = new Map()` (lamp id -> `load ?? 1`), and pushes, for each icon of type `lamp` with an entry, `{ text: String(load), x, y: o.y, red: false }` at the same `x` every other icon's number uses. It has no `kind` (so `overlaySymbols` and the tips are unchanged) and is never red. It shows always, with or without a preview and in the Relight, as the fuse and feed numbers do, whatever the load numbers box says (Q2: "Always, like fuses (Recommended)"). `cityview.ts` builds `loads` once per puzzle beside `ratings` and passes it. **test**: 1 case in `overlay.test.ts`: two lamp icons (load 2, and one with no `load`) and a breaker give `"2"` and `"1"` (not red) by the lamps, with a preview, with `null` and with `relighting` true; the breaker gets none from it.
2. [ ] **A scenery building's number** (Q1: "Every bulb (Recommended)"). Each scenery bulb (`OverlaySceneryIcon`) gets its own building's share, `String(SCENERY_BUILDING_LOAD)`, at `b.x + b.size / 2 + OVERLAY_LABEL_GAP`, `b.y`, drawn by the same `drawOverlayLabel` after the bulbs (a small `sceneryLabels(bulbs)` in `overlay.ts`, its labels joined to the frame's `labels` before `paintOverlay`, or added inside `overlayLabels`; the builder's choice). **test**: in criterion 1's case or one more: the `mini()` fixture's three bulbs each get `"1"`.
3. [ ] **The same style.** Every lamp number is drawn by `drawOverlayLabel` in `paintOverlay`'s existing loop: no new font, colour, halo or offset, and no copy of the helper. **no test** (the labels go through the one call already there).
4. [ ] **Josh sees it.** `npm run dev`, `s01-first-light`: a "1" by each building's lamp icon, reading like the fuse box's "x of y" beside it; the lamps' numbers add up to the power source's load when all are lit. `s13-look-from-behind` (many scenery buildings): a number by each bulb, nothing overlapping the goal markers worse than today's numbers do. **browser**.

**Tests B may touch.** None need rewriting: the existing `overlayLabels` cases pass no lamp icons, and "reports each drawn symbol by kind ..." (084 B) stays green because the lamp numbers carry no `kind`. If it doesn't, the builder stops and reports.

**Count.** 1 or 2 added, none rewritten. **Files.** `src/render3d/overlay.ts`, `src/render3d/cityview.ts`, `src/render3d/overlay.test.ts`. **Must not:** `src/render3d/glyphs.ts` (the style is reused, not changed), `src/core/`, `src/ui/`, `src/main.ts`, `src/grid/`.

## Order and pull requests
Two owners, two PRs, independent: either may merge first. Together they add at most 3 cases and rewrite at most 3, well under 15. No city is built in any test (fixtures only).

**The playtest snapshots.** `tests/playtest/` replays cue names; the `battery:released`, `battery:whine:*` and `battery:flat:ranout` cues leave its traces on battery stages. They go stale until the next release, which is expected.

## Files
This cut: `tickets/098-quiet-batteries-lamp-loads.md`. Sections A and B as above.

## Interfaces
- Nothing new in `src/core/`. Section A reads the same events and `SoundView`; section B reads the lamps' `load` from the converted puzzle the renderer already has, and `SCENERY_BUILDING_LOAD` (already exported from `src/core/citycircuit.ts`).
- Inside the renderer's own folder: `overlayLabels(..., hover, loads?)` gains an optional last parameter.
- No event, no new dependency. No Decided GDD rule changes and none is newly enforced, so `tickets/rules-coverage.md` is unchanged.

## Open questions
None open. All four were answered on one card, 1 Dec 2026: G1 "Approve (Recommended)", Q1 "Every bulb (Recommended)", Q2 "Always, like fuses (Recommended)", Q3 "Keep both (Recommended)". The criteria above are written to those answers.

1. **G1** (asked as ticket 094; renumbered 098 the same day). Question: "Approve ticket 094: silence the battery's charging whine and its turn-on sound, and draw each lamp's load as a number beside it in the same style as the fuse numbers (two small PRs, sound and renderer)?" Header: "094 G1". Options:
   - "Approve (Recommended)": both sections start now, with the answers below.
   - "Change it first": the architect re-cuts from your note before anyone builds.
   - "Not now": the ticket waits; the battery sounds and the lamps stay as they are.
   **Answered** (Josh, 1 Dec 2026, on a card: "Approve (Recommended)").
2. **Q1.** Question: "Should the small bulbs on scenery buildings (unnumbered buildings lit because they hang on a live line, each drawing 1) also get a load number, or only the lamps of the puzzle's own buildings?" Header: "Scenery nums". Options:
   - "Every bulb (Recommended)": each scenery bulb shows "1", so all the lamp numbers add up to the power source's load.
   - "Puzzle lamps only": only the numbered buildings' and posts' lamps get a number; scenery bulbs stay bare, with less on screen.
   **Answered** (Josh, 1 Dec 2026, on a card: "Every bulb (Recommended)").
3. **Q2.** Question: "When should a lamp's load number show beside it on the overlay?" Header: "Lamp nums on". Options:
   - "Always, like fuses (Recommended)": always drawn, in the Relight too and whatever the load numbers box says, as the fuse and power source numbers are.
   - "With load numbers": hidden when you turn the load numbers off (V or the gear's box), shown otherwise.
   - "Only while lit": a lamp shows its number only while it is lit; dark lamps are bare.
   **Answered** (Josh, 1 Dec 2026, on a card: "Always, like fuses (Recommended)").
4. **Q3.** Question: "The battery also has a short click when you stop it early and a tiny high tick when it finishes charging; should those go too?" Header: "Battery rest". Options:
   - "Keep both (Recommended)": only the charging whine and the turn-on sound are removed, as asked.
   - "Remove both": batteries make no sound at all.
   - "Remove the full tick": the stop click stays; the tick when charging finishes goes.
   - "Remove the stop click": the full tick stays; the click when stopping early goes.
   **Answered** (Josh, 1 Dec 2026, on a card: "Keep both (Recommended)").

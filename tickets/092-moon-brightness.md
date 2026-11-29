# 092 · A moon brightness slider

owner: renderer (R1), ui (U1, U2; U2 includes `src/main.ts`)
status: approved. G1: Josh, 29 Nov 2026, on a card: "Approve (Recommended)". Q1 to Q5 answered on the same cards (below).
branch: ticket/092-moon-brightness (the cut); one PR, sections in order R1, U1, U2 (see "Sections and PRs")

## Josh's words (29 Nov 2026, in chat)
> "I want to increate the brightness of the moon. Im getting complaints that the game is too dark. Can we add a moon brightness slider?"

## Josh's answers (29 Nov 2026, on cards, relayed by the main session)
- **G1 (092 start):** "Approve (Recommended)".
- **Q2, what the slider moves:** "Ambient and moon (Recommended)". One factor scales the ambient, the moon light and the moon's halo; tone mapping and exposure stay off.
- **Q1, the default:** "125% of today". `MOON_BRIGHTNESS.default` is 125.
- **Q3, the range and 081's fill cap:** "100% to 250%". The slider never goes darker than today; the fill cap stays on the base numbers and the player's setting may go past it to 2.5x.
- **Q5, the label:** "Brightness (Recommended)".
- **Q4, the title screen:** "Follows it (Recommended)".

## Goal
In the settings popover (the gear, 087) the player finds a brightness slider under Volume. Dragging it makes the night city lighter (or back down to today's look) at once, with no reload, in every Graphics tier (Fastest, Fast, High). The choice is saved and comes back on the next visit. With nothing saved the game opens at 125% of today's light (Q1), so new players do not meet the night that drew the complaints. Lit windows, the Relight's cascade, the brownout dip, the wires and the goal markers stay the brightest things on screen.

## How the night is lit today (read 29 Nov 2026 on `main` fd072e6)
- **The lights.** `applyLightMode` in `src/render3d/lightrig.ts` is the only code that sets the scene's global lights. At night it sets two:
  - an `AmbientLight` `0x4a5a7a` at **1.1** (`LIGHT_MODES.night.ambient`, `lighting.ts`, pinned in `docs/city-style/numbers.md`);
  - the moon, one `DirectionalLight` `0x8fa6d0` at **0.7** (`NIGHT_SKY.moon`, `nightsky.ts`, tuned by eye and not pinned). It shines from the moon disc: azimuth 0 (north, ahead of the play camera), elevation 18 degrees.
  - Night has no hemisphere light.
- **Tone mapping and exposure.** Night has `toneMapping: "none"` and `exposure: 1`. Three.js (0.187) applies `toneMappingExposure` only when tone mapping is on, so **exposure does nothing at night today**. Changing it would mean turning tone mapping on, and every lit material would then rebuild its shader once.
- **What the player sees.** The play camera looks north, toward the moon, so the walls facing it face away from the moon. By `nightFill` (the 081 SK fill cap), a camera-facing wall gets the ambient alone: luminance 0.349 x 1.1 = **0.38**. A roof gets 0.38 + 0.644 x 0.7 x sin 18 deg = **0.52**. **The moonlight alone hardly reaches the walls the player looks at.** A "moon brightness" that moved only the moon light would brighten the roofs and almost nothing else, so the slider scales the ambient and the moon together (Q2, Josh: "Ambient and moon (Recommended)").
- **What stays as it is.** The lit windows (emissive), the glow cards, the street lights (point lights), the gold target, the sparks and the bolt (FX), the wires' glow and pulses, the cue layer and the 2D overlay are not lit by the ambient or the moon. They add on top. A brighter fill does not brighten them; it narrows their contrast with the unlit walls. That is why the range has a top (Q3) and why the browser check below is at the top of the range.
- **The sky.** The moon disc (`0xe8ecf2`) is near white already; its halo is the `uHalo` uniform at 0.25 (`skydome.ts`). The dome, the stars and the background stay as they are. The Fast and Fastest fog is the background's colour and stays the same too.
- **The tiers.** No tier swaps materials or lights (`QUALITY_SETTINGS`: pixel ratio, antialias, street lights, reach, fps cap). All three take the rig's lights the same way. Fastest draws only on change (090 R, `drawDue`). The view bumps `drawRev` when the scene changes under it, and a brightness change must bump it as well.
- **The title screen** (`title3d.ts`) asks the rig for night too. It has no gear (the HUD is hidden there), so a player can only change the setting in play.
- **081 SK's fill cap** (criterion 3, `nightsky.test.ts`): "the moon never adds to an unlit wall or roof more than today's moon did". It also says "A tuning round that would break it stops; the main session asks Josh on a card whether the cap moves." Any setting above 100% breaks it; Josh moved it with Q3, "100% to 250%".

## Rules this ticket holds
The GDD's Decided rules are unchanged. This ticket adds one row to `tickets/rules-coverage.md`, under capacity and brownout: R1's browser check that the brownout dip still reads at the top of the slider. The style rules it must keep are D-037c (a lit lamp has a pool and a halo and flickers in a brownout) and D-042i (the cut and the Relight keep their looks). R1's browser check covers both.

## Sections and PRs
One pull request, `ticket/092-moon-brightness`, built in order: **R1** (renderer), then **U1** and **U2** (ui) on the same branch. It adds **2** test cases and rewrites none (well under 15). R1 is pure rig work and goes first, because U2 calls it. If the ui builder finds R1's setter missing or different, it stops and the ticket is re-cut.

### R1 · The rig scales the night's light by the setting (renderer)
- [ ] **One factor scales the night's fill.** `lightrig.ts` gets `setMoonBrightness(scene: Scene, percent: MoonPercent): void`. At night it sets the ambient to `LIGHT_MODES.night.ambient.intensity x percent / 100` and the moon light to `NIGHT_SKY.moon.intensity x percent / 100`. Their colours and the moon's direction are unchanged. It also sets the halo's `uHalo` to `min(1, NIGHT_SKY.moon.halo x percent / 100)` (Q2). It keeps the percent in `scene.userData`, so a later `applyLightMode` (a rebuild, day and back in a dev build) keeps it. A scene that was never set stays at 100, which is today's values, so the existing lightrig and night sky tests pass unchanged. In day, the call stores the percent and leaves the sun and hemisphere alone. The percent is clamped to `MOON_BRIGHTNESS.min`..`max` (`src/core/moon.ts`). No light is added or removed, and tone mapping, exposure, the background and the fog are untouched (Q2). **test**: 1 case in `lightrig.test.ts`. At 200 the ambient and moon are double the base, and the halo is doubled. A rebuild's `applyLightMode` keeps the 200. Day, then night, keeps the 200, and the light count is unchanged. At 100 the values are exactly the base.
- [ ] **The play view takes it live, in every tier.** `MapRenderer3d` (`renderer.ts`) gets an optional `setMoonBrightness?(percent: MoonPercent): void`. The city play view (`cityview.ts`) implements it with the rig's function and bumps `drawRev`, so Fastest draws the next frame (090 R). Fast and High draw every frame anyway. **browser**: in the dev pane, `?quality=lowest`, stage 01, the camera still: dragging the slider changes the city at once and the readout's calls are above 0 on the frames after a move. The same in `?quality=low` and `?quality=high`. No headless browser.
- [ ] **The title follows the saved setting** (Q4). `TitleViewOptions` (`titleview.ts`) gets `moon?: MoonPercent` (absent: `MOON_BRIGHTNESS.default`). `createTitleView` applies it after its `applyLightMode`, and again after the rebuild's. No setter on `TitleView`, since the title has no gear. **no test** (one call; the browser check below sees it).
- [ ] **The fill cap moves, as Josh chose** (Q3). `nightsky.test.ts`'s fill cap case stays as it is. It checks `NIGHT_SKY` at 100, which this ticket does not change. Its comment, and `light-and-accessibility.md` section 11, add one sentence: the player's brightness setting scales the night fill from 100% to 250% of these numbers (ticket 092; Josh, 29 Nov 2026, on a card: "100% to 250%"). **no test**.
- [ ] **The lit things still read at the top.** **browser** (Josh's eye, or the main session's in the dev pane with screenshots for Josh): at 250, on stage 01 and on one stage with a brownout, the lit windows stand out from the unlit walls, the brownout dip and flicker show, the Relight's cascade reads as the wow moment, and the wires, the goal markers and the overlay icons read. At 100 (today's look, the bottom of the range) and at the default 125 the same.

### U1 · The slider and its storage (ui)
- [ ] **Read and write.** `readMoonBrightness(storage)` and `writeMoonBrightness(storage, percent)` sit beside the other settings (`src/ui/quality.ts`, or `logic.ts` beside the audio prefs; the builder picks one). They use `MOON_STORAGE_KEY` and `MOON_BRIGHTNESS` from core. Absent, junk, `NaN` or a storage that throws reads `MOON_BRIGHTNESS.default`. Out of range is clamped to the nearest end. Write stores the whole number as a decimal string and returns false (without throwing) when storage is missing or refuses. **test**: 1 case covering all of these, with a fake storage.
- [ ] **The slider.** In `mountSound` (`src/ui/index.ts`), a row under Volume and above Graphics, built like Volume: a `label` with the word "Brightness" (Q5) and an `input type="range"` with `min`, `max` and `step` from `MOON_BRIGHTNESS`. Its `aria-label` is "Brightness", and its `aria-valuetext` is `"<n>%"`. The popover's open and close rules, focus order (the mute toggle first) and Esc order are unchanged. **browser**: open the gear; the row shows under Volume; Tab reaches it after Volume; arrow keys move it in steps of 5.
- [ ] **Live.** `UIDeps` gets `moon?: { percent: MoonPercent; onChange(percent: MoonPercent): void }`. With it absent, the row is not drawn. On `input` the slider's value goes through a pure `sliderToMoon(value: string): MoonPercent | null`, which sits beside `sliderToVolume`, gives null for junk and otherwise clamps to the range. A number is saved with `writeMoonBrightness` and passed to `onChange`. A map switch keeps the value, since the ui is re-mounted with main.ts's current percent. **test**: folded into the read-and-write case above (`sliderToMoon("200")` gives 200, `"999"` gives 250, `"50"` gives 100, `"x"` gives null). The ui's tests have no DOM (no jsdom, and none is added), so the row itself is **browser**: drag it and the city changes at once; close and reopen the gear and it holds the value.

### U2 · main.ts hands the setting to the views (ui)
- [ ] **One value for the page.** `src/main.ts` reads `readMoonBrightness(browserStorage())` once at start, before the title or any view is made, and keeps it as `moonPercent`. It passes `moon: moonPercent` in `createTitleView`'s options. Right after each `createMapRenderer3d` (beside the `setRenderTest` call), it calls `renderer.setMoonBrightness?.(moonPercent)`. It passes `moon: { percent: moonPercent, onChange }` to `mountUI`. `onChange` sets `moonPercent` and calls `session.renderer.setMoonBrightness?.(next)`, with no reload. **no test** (wiring; typecheck plus R1's browser check).
- [ ] **A reload keeps it.** **browser**: set 200, reload; the splash and title are brighter than at 100, the slider reads 200, and the city opens at 200.
- [ ] **The itch build.** `npm run build:itch` still builds, and the slider works in `npm run preview` of it. **browser**. No upload when this merges, unless Josh says.

**Tests in the PR:** 2 new cases (R1 one, U1 one), 0 rewritten, none removed. Each is in an existing file, so there is no new file's time to report. A builder that wants a third asks first.

## Files
- **R1 (renderer):** `src/render3d/lightrig.ts`, `lightrig.test.ts`, `renderer.ts` (the type), `cityview.ts` (the setter and `drawRev`), `titleview.ts`, `title3d.ts`, `nightsky.test.ts` (comment only), and `docs/city-style/light-and-accessibility.md` (the one sentence). `NIGHT_SKY`, `LIGHT_MODES` and `numbers.md` are not changed.
- **U1, U2 (ui):** `src/ui/index.ts`, `src/ui/quality.ts` or `src/ui/logic.ts`, one existing ui test file (`quality.test.ts` or `audio.test.ts`, beside the functions it tests), and `src/main.ts` (the start block near `initPageQuality`, `startScreens`'s `createTitleView` call, `open()`'s renderer and `mountUI` calls).
- Out of scope: `src/core/` (written by the architect, below), `src/audio/`, `tools/`, `puzzles/`.

## Interfaces
- **Written now in `src/core/moon.ts`** (exported from `src/core/index.ts`): `MoonPercent` (a whole-number percent of today's night light), `MOON_BRIGHTNESS` `{ min: 100, max: 250, step: 5, default: 125 }`, and `MOON_STORAGE_KEY = "rest-circuits.moon.v1"`. The numbers are Josh's answers to Q1 ("125% of today") and Q3 ("100% to 250%"); the step of 5 is the architect's.
- **Made by the builders** (render3d's and ui's own types): `setMoonBrightness(scene, percent)` in `lightrig.ts`; `MapRenderer3d.setMoonBrightness?`; `TitleViewOptions.moon?`; `UIDeps.moon?`.
- No events. No new dependencies.

## Open questions (for Josh, as cards). All answered 29 Nov 2026; see "Josh's answers" at the top. Kept below as asked.

Card 1 (G1 first):

1. **G1**
   - Question: Start ticket 092, a moon brightness slider in the settings gear that brightens the night city live, in one PR (renderer then ui, 2 tests)?
   - Header: "092 start"
   - Options:
     - "Approve (Recommended)": the renderer builds the light scaling, then the ui adds the slider and wiring on the same branch.
     - "Change it first": you say what to change and the architect re-cuts before anything is built.
     - "Not now": the ticket waits; nothing is built.
2. **Q2, what the slider moves**
   - Question: Should the 092 brightness slider scale the ambient fill and the moonlight together, given that the moon shines from behind the walls the camera sees?
   - Header: "Moves what"
   - Options:
     - "Ambient and moon (Recommended)": one factor scales the fill on every unlit face, plus the moon's halo. Lit windows, glows and wires stay as they are, so they stay the brightest.
     - "Moonlight only": only roofs and moon-facing walls brighten. The fronts the camera sees stay about as dark as today.
     - "Whole exposure": tone mapping on and everything scaled, lit windows and glows too. The colours shift, and each material rebuilds its shader once.
3. **Q1, the new default**
   - Question: With nothing saved, how bright should the 092 night start, against today's look?
   - Header: "Default"
   - Options:
     - "150% of today (Recommended)": noticeably lighter walls and streets; lit windows still stand out.
     - "125% of today": a gentle lift; players who find it dark raise the slider.
     - "200% of today": much lighter by default; the windows' contrast drops further.
     - "Today's (100%)": the look stays; only the slider is added.
4. **Q3, the range and the 081 fill cap**
   - Question: Should the 092 slider run from 50% to 250% of today's night light, moving 081's fill cap, which holds the moon at today's level?
   - Header: "Range"
   - Options:
     - "50% to 250% (Recommended)": the cap stays on the base numbers; the player may brighten past it up to 2.5x, or darken to half.
     - "100% to 250%": never darker than today; brighter up to 2.5x.
     - "50% to 200%": a lower top, so the lit windows keep more contrast.

Card 2:

5. **Q5, the slider's word**
   - Question: What should the 092 slider in the settings gear be called?
   - Header: "Label"
   - Options:
     - "Brightness (Recommended)": the word a player looks for when a game is too dark.
     - "Moon brightness": your word; says what it moves.
     - "Moonlight": short, and in the game's voice.
6. **Q4, the title screen**
   - Question: Should the title screen's moon and lit building follow the 092 brightness setting saved in play?
   - Header: "Title too"
   - Options:
     - "Follows it (Recommended)": the title opens at the saved brightness, the same as play.
     - "Stays as today": the title keeps today's look whatever is saved.

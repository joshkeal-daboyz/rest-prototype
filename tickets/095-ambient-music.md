# 095 · Background music: "Ambient Space" and "Orbit", credited on the main menu

owner: main session (section A: the music files and their licence note), sound (section S: `src/audio/`), ui (section U: `src/ui/screens.ts`, `src/ui/logic.ts`, its test, one style in `index.html`, one call in `src/main.ts`)
status: approved. G1: Josh, 1 Dec 2026, on a card: "Approve (Recommended)". Q1: "Shuffle (Recommended)". Q2: "Orbit's page (Recommended)".
branch: ticket/095-ambient-music (this cut: `src/core/music.ts`, `setMusic` on `SoundEngine`, this file). One PR, sections in order A, S, U. **U builds only after PR #190 (ticket 093, the menus) has merged**, and the branch merges `origin/main` first.

(First cut as "093 · ambient music" on 1 Dec 2026. That number belongs to `tickets/093-menus.md`, another session's ticket, so this ticket was renumbered 095 before anything was committed.)

## Josh's words (1 Dec 2026, in chat)
> "Ambient Space (Magic Eyes): free, but you must credit the composer (CC BY 4.0)... This one. And credit the composer in the main menu at the bottom on the right. Add a link to the site."

Then, the same day, instead of approving the first cut:
> "I'm going to add this artist as well: https://florianstracker.itch.io/orbit-free-ambient-video-game-music  I will download."

After playing the branch (PR #194), the same day:
> "The music should start when the game launches"

That is section S2 below. **A browser can't be made to play sound before the player has interacted with the page** (autoplay rules). So "at launch" means: at launch when the browser permits it (for example after itch.io's "Run game" click, which counts as user activation for the game's frame, Chrome's media-engagement allowance for a site often played, or a reload after interacting), and otherwise at the first click or key, as before.

## Josh's answers (1 Dec 2026, on cards, relayed by the main session)
- **Where the music plays:** "Title and night (Recommended)". It starts on the main menu and keeps playing, unbroken, through play.
- **Ambient Space's credit link:** "SoundCloud", https://soundcloud.com/nolesound.
- **The downloads:** "I'll download it" (Ambient Space) and "I will download" (Orbit). Josh downloads both and says where each is; section A takes those paths as its input.
- **Converting:** "Install ffmpeg (Recommended)". The main session installs ffmpeg (winget) on Josh's PC; it is a machine tool, not a repo dependency.
- **G1 on the first cut:** not given; Josh added Orbit instead.
- **G1 (095 start), on the re-cut:** "Approve (Recommended)".
- **Q1, the order of the five tracks:** "Shuffle (Recommended)". A random order, never the same track twice in a row, crossfading between tracks.
- **Q2, Florian Stracker's link:** "Orbit's page (Recommended)". "Orbit" links to https://florianstracker.itch.io/orbit-free-ambient-video-game-music (`MUSIC_CREDITS[1].url`).

## The music (read 1 Dec 2026)
- **"Ambient Space"** by Noles (nolesound), posted on itch.io by Magic Eyes (https://magic-eyes.itch.io/ambient-space). CC BY 4.0. One file, `Ambient Space.wav`, 32 MB, about 3 minutes. The creator: "Please credit me and let me know if you have used this music" and "you can use with credit to my page." Telling him is Josh's to do; no agent contacts anyone.
- **"Orbit"** by Florian Stracker (https://florianstracker.itch.io/orbit-free-ambient-video-game-music). Free or pay what you want. Licence: it "can be used in any commercial video game project without the need for crediting"; Josh credits him anyway. Four tracks, Jupiter 2:10, Saturn 1:41, Uranus 1:55, Neptune 5:01, each in 3 layers (12 stems), loopable, as WAV and OGG; an 850 MB zip. The page doesn't mention redistributing the raw files; this ticket ships only converted, mixed MP3s inside the game build, which is use in a game.

## Decided here (not open questions)
- **Five tracks, each one file, the full mix.** Each Orbit track is mixed down to one file: if the pack has a full mix per track, that is used; if the three layers are meant to stack, the main session sums them with ffmpeg (`amix`, no normalising of the sum); if they are alternative intensities, it uses the fullest one. It says which in its report and in `CREDITS.md`. Playing the stems as separate layers (rising and falling with the night) is a later ticket if Josh wants it.
- **MP3, 160 kbps stereo, loudness matched.** Every browser decodes MP3, Safari and iPad included. Each file is converted from the WAV (not the OGG) with ffmpeg and loudness-normalised to the same target (`loudnorm`, about -20 LUFS integrated) so two composers' tracks play at one level. About 16 MB in all for about 14 minutes of music. The WAVs, the OGGs and the 850 MB zip are never committed.
- **Where they live: `src/audio/music/<id>.mp3`**, ids from `MUSIC_TRACKS` (`ambient-space`, `orbit-jupiter`, `orbit-saturn`, `orbit-uranus`, `orbit-neptune`), each imported with Vite's `?url` from `src/audio/music.ts`. Vite copies them into the build's `assets/` with hashed names, so they ship on GitHub Pages and in the itch zip (083 zips the built page) with no change to the build scripts.
- **The licence note: `src/audio/music/CREDITS.md`.** One entry per work: title, author, where it was downloaded (the itch page), where the on-screen credit links, the licence (CC BY 4.0 with its link for Ambient Space; Orbit's own licence words, quoted, with the page link), the download date, and what was changed: "Converted from the original WAV to MP3 (160 kbps) and loudness-normalised; for Orbit, the three layers mixed into one file [or: the full mix used]. Played in the game in a shuffled playlist with 4 s crossfades." CC BY needs the change stated; this file and the on-screen credit state it.
- **Played by streaming, not decoding whole.** Neptune decoded to raw samples would be over 100 MB of memory, so each track plays from an `<audio>` element through `createMediaElementSource` into the music gain. At most two tracks are open at once (the one playing and the one fading in); the next is opened a few seconds before it is due.
- **The music goes into the master, not the duck.** A blow ducks the hum and the whine, not the music. Its level is `MUSIC.gainDb` (-18 dB; the sound builder may tune it by ear between -24 and -12) so it sits under the cues and stays clear of the master's compressor (threshold -10 dB).
- **No music slider.** One Volume for everything, as today.
- **The credit line, against 093's menu.** After #190 the main menu is the game's name with the stages panel under it, top left; the menu takes no key of its own (Tab moves through the dropdown and buttons; the old page-wide Enter handler is gone), and a page click acts only on the splash and the goodbye line. So the credit needs no key fix: its links are plain links, reached by Tab after Quit.

## Goal
From launch when the browser allows it, otherwise from the first click or key on the splash (S2), quiet ambient music plays on the main menu and carries on, unbroken, through every stage: the five tracks in a shuffled order (Q1, "Shuffle"), each crossfading into the next, never the same track twice in a row, for as long as the player stays. It fades in when it starts. The gear's mute and Volume slider apply to it as to every other sound. At the bottom right of the main menu, small and quiet, two lines credit the composers:

```
Music: "Ambient Space" by Noles, CC BY 4.0
"Orbit" by Florian Stracker
```

"Ambient Space" links to Noles' SoundCloud, "CC BY 4.0" to the licence, "Orbit" to Florian Stracker's itch page for the pack; each opens in a new tab. The music and the credits ship in the web build and the itch zip.

## Sections and PRs
One PR, built in order on `ticket/095-ambient-music`: A, then S, then U (U after #190 merges). The cut adds `setMusic` to `SoundEngine`, so typecheck is red on the branch until S implements it; that is why the three go in one PR. The PR adds at most 5 test cases (S: 4, U: 1) and rewrites none. S2 (added after Josh played it) adds or rewrites at most 2 more, so the PR stays at 7 at most, within 15.

### Section A (main session): the files
Waits on G1 and on the paths to Josh's two downloads.
1. [ ] From the files at the paths Josh gives, the five `src/audio/music/<id>.mp3` (converted, mixed and normalised as above; under 20 MB together) and `src/audio/music/CREDITS.md` are committed on the branch before S starts. No WAV, OGG or zip is committed. The report says how Orbit's layers were treated and each file's length and size. **no test**

### Section S (sound): the playlist
2. [ ] **The order.** A pure function picks the next track from `MUSIC_TRACKS` given the one just played and a random number (injected): any track but the last one (Q1 "Shuffle"); the first pick is random too. A track that failed to load is left out of later picks; with only one left, it repeats. The crossfade times come from a pure function too: the next track starts `MUSIC.crossfade_s` before the current one ends, the old ramps to silence and the new ramps up over that overlap, so there is never a gap or a doubling. Tracks are moved on by the audio clock and the element's own timing (`timeupdate` / `ended`), never by `update()`, because no `update()` runs on the main menu. **test** (one case on the two pure functions: no repeat over many picks, every track reached, two consecutive tracks overlap by exactly the crossfade)
3. [ ] **Unlock and start.** `setMusic(true)` before the first gesture remembers the wish and creates no audio node. At the unlock the first track starts, fading from silence to `MUSIC.gainDb` over `MUSIC.fadeIn_s`, through one music gain into the master (not the duck), so `setMuted` and `setVolume` act on it with no code of their own. A second `setMusic(true)` starts nothing more. The element factory is injectable (`createEngine` takes it; `createAudio` defaults it to real `<audio>` elements on the `?url` imports), so tests never read a real file. **test** (engine, with `fakeContext.ts` and a fake element: nothing before the gesture; after it, one source, its gain connected to the master node, the fade-in ramp)
4. [ ] **Stop.** `setMusic(false)` ramps the music to silence over `MUSIC.fadeOut_s` and then pauses and releases every open track; `setMusic(true)` after that starts again with the fade-in. `attach`'s detach (leaving a stage, or 093's Stage Select) never touches the music. **test** (engine; one case)
5. [ ] **Never throws.** No Web Audio, an element that errors or a file that is missing: that track is skipped with one `console.warn` naming it, the next plays, and every other sound still plays. All five failing leaves the game running in silence. **test** (one case: a fake element that errors)
6. [ ] The 432 Hz rule (`sound.md`) is about synthesised notes; recorded music is exempt, and `tuningScan.test.ts` doesn't scan it. **no test**

### Section U (ui): the credits and the call (after #190 merges)
7. [ ] **The credit lines.** Inside the main menu's group (093's `.screen-menu` screen, so it shows only with the menu and hides on the splash, the goodbye line and in play), but placed at the bottom right of the screen (absolute, about 2 vh from the bottom and 2 vw from the right), right-aligned, small (about 12 px), the title's colour at reduced opacity with the same text shadow. Two lines as in the Goal: one per entry of `MUSIC_CREDITS`, the first prefixed "Music: "; the work's name in quotes is a link to `url`; a `licence`, when present, follows as ", " and a link with its name. Every link has `target="_blank"` and `rel="noopener noreferrer"`. Every word and link comes from `MUSIC_CREDITS`; none is typed into `screens.ts`. **test** (a pure builder in `logic.ts`, e.g. `creditLines(MUSIC_CREDITS)`, gives each line's text pieces and links; one case: two lines, three links with the right hrefs, no licence piece for Orbit)
8. [ ] **It doesn't get in the menu's way.** A click on a credit link opens the page and does nothing else on the menu (093's page click acts only on the splash and the goodbye line); Tab reaches the three links after Quit; the dropdown, Play, Clear progress and Quit work as 093 left them. If #190 as merged handles keys or clicks differently from what this ticket read on its branch, the builder keeps this criterion's outcome and says what it changed. **browser**
9. [ ] **The call.** `src/main.ts` calls `audio.setMusic(true)` once at start, before the splash, and never turns it off: the music carries on from the menu into every stage and back (Josh: "Title and night"). Dev addresses that skip the splash (`puzzle=`, `city=`, ...) get the music too. **no test**
10. [ ] **Josh plays it** (`npm run dev`, plain address): the music fades in at the first click on the splash and carries on into a stage and back to the menu through the gear's Stage Select; left for several minutes, the tracks change with a crossfade and no gap, and the same track never plays twice running; mute and Volume in the gear act on it; the credits sit bottom right on the main menu and the three links open the right pages in new tabs. Then `npm run build` and check `dist/assets/` holds the five MP3s. **browser**

### Section S2 (sound): start at launch when the browser allows it
Added 1 Dec 2026 after Josh played PR #194: "The music should start when the game launches". Today the AudioContext is made only at the first pointerdown or keydown (the unlock in `engine.ts`), so the music always waits for a click.
11. [ ] **Try at once.** When `setMusic(true)` is called (main.ts calls it at start), the engine makes the context straight away and calls `resume()`, without waiting for a gesture, and starts the playlist (`play()` on the first track). If the context runs and `play()` resolves, the music fades in at launch. **test** (engine, with a fake context that is already running: the first track's element plays and the fade-in starts with no gesture dispatched)
12. [ ] **Refused quietly, then the first gesture.** If the browser refuses (the context stays `"suspended"`, or `play()` rejects with `NotAllowedError`), nothing sounds and the engine waits for the first pointerdown or keydown, as now, then starts the music with the fade-in. An autoplay refusal is not a failure: no `console.warn` for it, and the track is not added to the failed set (this also settles the review's could-improve 1). A missing or broken file still fails as in criterion 5. **test** (engine: `play()` rejects with `NotAllowedError` before the gesture; no warn, and after the gesture the same track plays)
13. [ ] **The effects are unchanged.** Before the first gesture the effects behave as today (nothing is heard while the context is suspended); they only share the context made early. The unlock still resumes it on the first gesture, and the never-throw rule holds (no Web Audio, or a factory that throws: silence, as today). **no test** (the existing engine tests cover it)
14. [ ] **Josh checks it** (`npm run dev`, a reload after clicking on the page; and the itch page after "Run game"): the music fades in at launch; on a fresh tab with no interaction it starts at the first click or key, with no warnings in the console. **browser**

## Files
- **A (main session):** `src/audio/music/*.mp3` (the five ids), `src/audio/music/CREDITS.md`. Inputs: Josh's downloads, at the paths he gives. Nothing he downloads is committed, and ffmpeg stays outside the repo.
- **S (sound):** `src/audio/` (`engine.ts`, `shell.ts`, `types.ts`, `index.ts`, `fakeContext.ts`, a new `music.ts` and `music.test.ts`, or cases in `engine.test.ts`). Not the files A commits.
- **S2 (sound):** `src/audio/` only (`engine.ts`, `music.ts`, their tests, `fakeContext.ts` if the fake needs a running state).
- **U (ui):** `src/ui/screens.ts`, `src/ui/logic.ts`, `src/ui/logic.test.ts`, `index.html` (one `.menu-credit` style rule beside 093's menu styles, nothing else), `src/main.ts` (the one `setMusic` call).
- Nothing else. The itch build scripts (`tools/`) are not changed; if `dist/` lacks the MP3s, the builder reports it.

## Interfaces
Written into `src/core/` with this cut:
- `src/core/music.ts`: `MusicCredit`, `MUSIC_CREDITS` (Noles with SoundCloud and CC BY 4.0; Florian Stracker with the Orbit page, no licence shown), `MUSIC_TRACKS` and `MusicTrackId`, and `MUSIC` (`gainDb` -18, `fadeIn_s` 3, `fadeOut_s` 2, `crossfade_s` 4). Exported from `src/core/index.ts`.
- `src/core/audio.ts`: `SoundEngine.setMusic(on: boolean): void`.
- Sound-owned, the builder's own: `AudioContextLike` in `src/audio/types.ts` gains `createMediaElementSource`, and the element type it takes.
- **No new dependency.** Vite's `?url` import is built in (`vite/client` types are already in `tsconfig.json`). ffmpeg is a tool on Josh's PC (approved: "Install ffmpeg (Recommended)"), not a package.

## Open questions
None. Every question was answered on cards, 1 Dec 2026 (above and in the status line).

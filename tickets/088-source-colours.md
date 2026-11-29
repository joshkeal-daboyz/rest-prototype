# 088 · Each power source's wires in its own colour

owner: per section (renderer A; ui B; puzzle-designer C; see Sections)
status: approved (G1, Josh, 29 Nov 2026, on a card: "Approve (Recommended)"). Q2 to Q9 answered the same day, on cards (below); the answers are folded into the criteria.
branch: `ticket/088-source-colours` holds this cut (this file, `src/core/sources.ts`, its export in `src/core/index.ts`, one row of `tickets/rules-coverage.md`). One branch per pull request: `ticket/088<x>-<slug>`, from `main`.

## Josh's words (29 Nov 2026, in chat)
> "Lets update the color of cables when you have more than one power source to give a clear indication of which power sources are reaching which items. Add purple for the second and green for the third."

## Josh's answers (29 Nov 2026, on cards, relayed by the main session)
- Q1 "088 start": "Approve (Recommended)"
- Q2 Colour what: "Wires, source icon, HUD (Recommended)". A5 and B stand.
- Q3 Shades: "Violet and leaf green (Recommended)". Slot 1 #a07cff, slot 2 #63e06b.
- Q4 Meeting: "Split where they meet (Recommended)". A2 stands.
- Q5 Battery: "Pale white (Recommended)". `BATTERY_ONLY_COLOUR` stands.
- Q6 Colourblind: "Colour only for now (Recommended)". No pulse pattern.
- Q7 and Q8, asked together on one question: "Tip + keep colours (Recommended)". C adds the s12 tip line; in a brownout every wire keeps its colour and flickers as today (A4).
- Q9 4th source: "Pick one now", then, on a follow-up card asking which colour: "Orange #ff8a3d (Recommended)". `SOURCE_COLOURS` gains slot 3, orange #ff8a3d; a fifth source and beyond reuse the colours in turn, and such a stage's design note must say so.

## Goal
On a stage with two or more power sources, the player sees at a glance which source reaches which building: every live wire glows and pulses in the colour of the source that carries it, the first source in today's cyan-blue, the second in violet, the third in leaf green, a fourth in orange. Each power source's icon on the overlay, and its row in the HUD, wear the same colour, so a wire can be matched to its source and its "x of y" reading. A stage with one power source looks exactly as it does today.

## What exists (read 29 Nov 2026 at 77d45bd)
- **Stages with two or more power sources:** s12 Draw the line (West, East), s15 The fuse above (West, North), s18 Make before break (North, South), s19 The cell (West, East, plus a battery), s22 Move the meeting (West, East), s24 Hold the spring (West, East, plus a battery), s25 The whole chain (West, East, plus a battery). Every other stage has one. **No stage has a third**, so green and orange are seen only on a fixture until a stage uses them; `tickets/rules-coverage.md` records a 4-feed map tested in 027 G, and the validator has no upper limit (Q9: a fifth and beyond reuse the colours in turn).
- **Which source feeds what: already in the grid.** `GridState.feedOf` (src/core/state.ts `FeedState`, filled by src/grid/grid.ts since 015 A) maps every powered node and line to the feed whose flow carries it: nearest feed by hops, ties to the feed listed first, then the file's line order. Feed flow only: a node or line lit only by a released battery is absent. Lamps are leaves, so each building has exactly one carrier. **No grid-simulator section is needed.**
- **The converted lines.** The conversion (081 S1) turns each file line `L` into `L~a`, `L` and `L~b`; the 3D view draws the whole run for `L` (cityview.ts `jobWires`, `linesAround`, `wholeFraction`). Where two sources' flows meet on one file line, its segments can be carried by different feeds: `feedOf` has each of the three.
- **How a wire is drawn today** (`src/render3d/cityview.ts`, `drawLive`): the overlay draws **no lines** (081 E4); the cables are the 3D wires. Each job wire has a static teal tint (`JOB_WIRE_TINT` 0x2a7f99 at 40%, never written in play), a live glow (`GLOW_COLOUR` 0x4fd1ff at 0.55, additive, per instance; dimmed by the brownout flicker), and pulses (one material, 0xe8fbff) that run away from the source. A dead wire has no glow and no pulse. The control cue (081 NC2, `controlcue.ts`) draws over it on hover: amber `CUE_ON` 0xffd27a for wires a throw would make live, pale `CUE_OFF` 0xdfe9ff for wires it would make dead. Scenery buildings' drops (081 S4) glow and pulse as job wires, on hidden lines that `feedOf` also carries.
- **The first source's colour, kept:** glow 0x4fd1ff, pulses 0xe8fbff (slot 0 of `SOURCE_COLOURS`).
- **The overlay's icons** (`overlay.ts`, `glyphs.ts`): live reads by shape and a cyan stroke (`NODE_LIVE` #7fdcff, `LINE_LIVE` #4fd1ff); the power source's icon is a box with a bolt, the bolt warm (`WARM`) when live. The feed's "x of y" number turns red (`ALARM`) when over.
- **Colours already taken:** red #ff5a4d (a fault, a blown fuse, an over number), amber (the control cue's live wires, the lit windows and bulbs `WARM` #ffd37a, the sound-on waves #f2b84b), warm white (the goal markers `TARGET` #ffe9a8), magenta #ff3df0 (the tribe's ribbon on breakers and switches), pale white (the cue's dead wires, the pulses). Purple sits next to the ribbon's magenta, so slot 1 is a blue-leaning violet (Q3). Green is free in the job (the city's green facades are lit by the scene, not additive glow).
- **The HUD rows** (`src/ui/logic.ts` `capacityRows`, drawn in `src/ui/index.ts`): one row per feed on a multi-feed map, "West · Lv15 Power source — using 9 of 15", in file order.
- **s12's tips box** (084 T) already teaches the second source in three lines; the box allows four (`TIPS_MAX_LINES`).

## Rules this ticket holds
- **Power flows from the feed outward; dead branches show nothing** (brief, Rules carried over). A wire the grid does not power draws no glow and no pulse, whatever its source would be; the colour only ever tells who carries a wire that is live. Criterion A1.
- **The Relight can't be interrupted** (Decided). The colours change nothing about the Relight's order or timing; power runs down each wire in its carrier's colour. Criterion A4.
- **Brownout** (Draft, multi-feed rule 3): any feed over browns the whole section; the colour does not change who is over or what counts as lit. Criterion A4 (Q8: colours kept, flicker as today).
- **Nearest feed carries it** (Draft, multi-feed rule 2): the colour is `feedOf`'s answer and nothing else; the renderer never works out a carrier of its own.

## The colours (in `src/core/sources.ts`)
`SOURCE_COLOURS[slot]`, where `slot` is the feed's place among `puzzleFeeds(puzzle)` (file order): 0 cyan-blue (today's, glow 0x4fd1ff, pulse 0xe8fbff), 1 violet (0xa07cff, pulse 0xefe6ff), 2 leaf green (0x63e06b, pulse 0xe6ffe8), 3 orange (0xff8a3d, pulse 0xfff0e6; redder than the amber control cue and the lit windows, less red than a fault). A slot from 4 on takes `SOURCE_COLOURS[slot % 4]`. `BATTERY_ONLY_COLOUR` (0xdfe6f2) for a wire lit only by a released battery on a multi-feed map. All settled by Josh's answers (Q3, Q5, Q9); a change is a re-cut.

**Colour-blind reading.** The first three differ in hue and in brightness (cyan the brightest, green next, violet the darkest), which keeps them apart for most readers. For red-green colour blindness (deuteranopia, protanopia) cyan and violet both drift toward blue and separate mainly by brightness; for tritanopia cyan and green come closer. The second cue is the HUD row's swatch beside the source's name and its "x of y" (B), and the source icon's ring (A3). A cue that does not rely on colour at all (a pulse pattern per source) is not in this ticket: Josh, Q6, "Colour only for now (Recommended)"; revisit after he has played.

## Sections, in order
A first. B and C need only `src/core/sources.ts` (merged with this cut) and may run beside A; B waits for 087 (settings gear, `src/ui/`) to merge, since both touch `src/ui/index.ts`. Each is its own pull request. Total for the ticket: at most 5 test cases (aim 4); A at most 4, B 1, C none. No test is removed.

### A · The wires and the source icons in their source's colour (renderer). Branch `ticket/088a-source-colours-3d`
1. [ ] **Whose wire.** A pure helper in a new `src/render3d/sourcecolour.ts` answers, for a drawn wire's stretch, a `WireSource` (`src/core/sources.ts`): `feed` with the carrier's slot (its place in `puzzleFeeds` order, from `GridState.feedOf`), `battery` when the line is powered but absent from `feedOf` (lit only by a released battery), `dead` when not powered. It reads `feedOf` only; it never works out a carrier. The colour of a slot is `SOURCE_COLOURS[slot % 4]` (Q9). **test**: 1 case on a typed fake state with five feeds (no city, no fixture file): one line carried by each feed gives slots 0 to 4 in file order (with the feeds listed in an order unlike their ids, so a sort by id would fail), slot 3 colours orange and slot 4 colours as slot 0; a battery-only line gives `battery`, an unpowered line `dead`.
2. [ ] **Where two sources meet** (Q4: "Split where they meet (Recommended)"). For a file line the conversion split (`linesAround` has it), each third of the drawn run, counted from the line's `from` end, takes the carrier of its own segment: the first third `L~a`'s, the middle `L`'s, the last `L~b`'s. A line not split takes `feedOf(L)` along its whole run. So a wire where West and East meet shows violet up to the meeting and cyan past it. **test**: 1 case on the same kind of fake state: a split line with `L~a` on feed 0 and `L`, `L~b` on feed 1 gives slot 0 on a stretch in the first third and slot 1 on stretches in the middle and last thirds; a reversed run (`flip`) still counts from `from`.
3. [ ] **Drawn.** In `drawLive`, each live glow sample takes its stretch's `glow` colour at today's strength (0.55, times the brownout wobble) and each pulse its `pulse` colour (the pulse mesh gets per-instance colour; its material goes white). The x-ray copies follow. Battery-only stretches take `BATTERY_ONLY_COLOUR` on a map with two or more feeds and slot 0 on a one-feed map. Dead stretches draw nothing, as today. The static tint, the control cue and the brownout and break effects are unchanged. If violet, green or orange does not read over the teal tint by eye, the builder may raise that colour's glow strength alone (a named constant, beside the 0.55) and says so; it changes no hue. **browser**: s12 in `npm run dev`: West is listed first, so West's wires are cyan-blue and East's violet; throw the switch that moves the meeting and watch a building's drop change colour with its carrier. s19 with the battery released: its far side pale white. s01: looks as today.
4. [ ] **Brownout and the Relight.** In a brownout every live wire keeps its source's colour and flickers as today (Q8: "Tip + keep colours (Recommended)"); the over source is told by its red number and its arcs, as today. During the Relight each wire lights in its carrier's colour as the power reaches it, in the Relight's own order and time, read from the final state's `feedOf`; nothing about the order, timing or input lock changes. **no test** (the colour comes from criterion 1's helper; the order and lock are tested where they live). **browser**: s12 overloaded, then won.
5. [ ] **The power source's icon** (Q2: "Wires, source icon, HUD (Recommended)"). On a map with two or more feeds each power source's overlay icon gets a ring in its slot's `css` colour, drawn whether or not it carries load; the bolt keeps its warm/dim meaning. A one-feed map draws the icon as today, no ring. `GlyphSpec` gains an optional `ring?: string`; nothing else in the icon changes. **test**: 1 case in the existing `src/render3d/overlay.test.ts` (or `glyphs.test.ts` if the spec is built there): on a two-feed typed fixture the two feed icons carry slot 0's and slot 1's `css`, and on a one-feed fixture the feed icon has no ring.The building bulbs (084 L) are not ringed: buildings keep their warm light (Q2).
6. [ ] **One-feed maps unchanged.** On a map with one feed every wire, pulse and icon draws exactly as before this ticket: slot 0's values are today's constants, and the city view's `GLOW_COLOUR` and pulse colour now read them from `SOURCE_COLOURS[0]`. **no test** (a value; criterion 1 covers slot 0). **browser**: s01.

**Count:** at most 4 test cases (criteria 1, 2, 5, plus one spare if the builder splits criterion 1's battery and dead stretches). New file `src/render3d/sourcecolour.test.ts`, under 1 s, no city, no model.

**Files:** `src/render3d/sourcecolour.ts`, `src/render3d/sourcecolour.test.ts` (new), `src/render3d/cityview.ts`, `src/render3d/overlay.ts`, `src/render3d/overlay.test.ts`, `src/render3d/glyphs.ts`. **Must not:** `src/core/` (the colours are settled in this cut; a change is a re-cut), `src/grid/`, `src/ui/`, `src/play/`, `puzzles/`, `tools/`, `src/render3d/controlcue.ts`.

### B · The HUD row's swatch (ui). Branch `ticket/088b-source-swatch`, after 087 merges
Josh, Q2: "Wires, source icon, HUD (Recommended)".
1. [ ] On a map with two or more feeds, each `capacityRows` row carries its feed's `swatch` (`SOURCE_COLOURS[slot % 4].css`, slot = the row's place in `feeds`), and `src/ui/index.ts` draws it as a small filled dot before the row's text. The text is unchanged, so the row still names its source in words. A one-feed map's single row has no swatch and draws as today. `capacityRowsKey` (`src/ui/frame.ts`) includes the swatch only if it must for the row to redraw; a feed's slot never changes during a stage. **test**: 1 case in the existing `src/ui/logic.test.ts`: two feeds give two rows with slot 0's and slot 1's `css`; one feed gives a row with no swatch. **browser**: s12's HUD, two dots matching the wires.

**Count:** 1 test case. **Files:** `src/ui/logic.ts`, `src/ui/logic.test.ts`, `src/ui/index.ts`, `src/ui/frame.ts` only if the key must change. **Must not:** `src/core/`, `src/render3d/`, `src/grid/`, `src/play/`, `src/main.ts`.

### C · s12's tips box names the colours (puzzle-designer). Branch `ticket/088c-s12-colour-tip`
Josh, Q7 and Q8 together: "Tip + keep colours (Recommended)".
1. [ ] s12's `tips` gains a fourth line, after the three it has, within `TIPS_LINE_MAX` and with at most two icon tokens, in the words of 084 T ("power source", never "feed"), for example: `Each power source {feed} lights its own wires in its own colour, so you can see which one reaches each building {building}.` The design note `puzzles/city/s12-draw-the-line.md` gains the line, and why, in its *Tips* section. `npm run check puzzles/city/` passes. **no test** (the check holds the line's rules). **browser**: open s12, read the box.

**Count:** none. **Files:** `puzzles/city/s12-draw-the-line.city.json` (its `tips` only), `puzzles/city/s12-draw-the-line.md`. **Must not:** `puzzles/city/locked/`, any other stage, `src/`, `tools/`.

## Files
Per section, above. This cut: `tickets/088-source-colours.md`, `src/core/sources.ts`, `src/core/index.ts` (its export), `tickets/rules-coverage.md`.

## Interfaces
Written into `src/core/sources.ts` with this cut (exported from `src/core/index.ts`):

```ts
export interface SourceColour { readonly glow: number; readonly pulse: number; readonly css: string }
export const SOURCE_COLOURS: readonly [SourceColour, SourceColour, SourceColour, SourceColour];
export const BATTERY_ONLY_COLOUR: SourceColour;
export type WireSource = { readonly kind: "feed"; readonly slot: number } | { readonly kind: "battery" } | { readonly kind: "dead" };
```

Section A's helper signature is the renderer's to choose, in `src/render3d/sourcecolour.ts`, returning `WireSource`. `GlyphSpec.ring?: string` (A5) and `CapacityRow.swatch?: string` (B) are added by their owners in their own folders. No new events. No new dependencies. No grid change: `GridState.feedOf` already answers "which source reaches this".

## Open questions (for Josh)
None open. All nine were answered on 29 Nov 2026 (see *Josh's answers* at the top). The cards as they were asked are kept below for the record.

**Card 1**

- **Q1 · Question:** Shall ticket 088 (wires coloured by power source: renderer first, then the HUD swatch and an s12 tip) start as cut? **Header:** "088 start"
  - **Approve (Recommended):** A (the wires and source icons) is built first; B and C follow, each as asked below.
  - **Change it first:** the architect re-cuts from your note before anything is built.
  - **Not now:** the ticket waits; nothing is built.
- **Q2 · Question:** On stages with two or more power sources, which things should wear each source's colour? **Header:** "Colour what"
  - **Wires, source icon, HUD (Recommended):** wires glow and pulse in their source's colour; each power-source icon gets a ring in it and its HUD row a matching dot; buildings keep their warm light.
  - **Wires only:** only the cables change; the icons and the HUD stay as today (A5 and B are dropped).
  - **Also the building bulbs:** as the first, plus each lit building's bulb icon gets a ring in the colour of the source lighting it.
- **Q3 · Question:** Which purple and green should the second and third power sources' wires use? **Header:** "Shades"
  - **Violet and leaf green (Recommended):** violet #a07cff, bluer than the breakers' pink ribbon so the two never mix up, and green #63e06b.
  - **Deep purple and lime:** #8a3dff and #a6ff3d: a stronger purple and a yellower green, both brighter against the dark.
  - **Pick by eye in s12:** the builder tries a few on s12 and shows you pictures before A merges.
- **Q4 · Question:** Where two power sources meet on one wire (as on s12 and s22), how should that wire be coloured? **Header:** "Meeting"
  - **Split where they meet (Recommended):** each part of the wire takes the colour of the source reaching it, so you see the meeting point on the wire.
  - **Whole wire, one source:** the wire takes the colour of the one source the game credits it to; the meeting point is not shown.

**Card 2**

- **Q5 · Question:** On s19, s24 and s25, what colour should wires lit only by a released battery be? **Header:** "Battery"
  - **Pale white (Recommended):** no source's colour, since no source is feeding them; a battery on a one-source stage keeps today's blue.
  - **First source's blue:** as today; on a two-source stage it reads as if the first source fed them.
- **Q6 · Question:** Should the power sources also differ by something other than colour, for colour-blind players? **Header:** "Colourblind"
  - **Colour only for now (Recommended):** the colours differ in brightness too, and the HUD dot and name back them up; revisit after you have played.
  - **Add a pulse pattern:** the second source's pulses run in pairs and the third's in threes, so the sources read without colour (more renderer work, one more test).
- **Q7 · Question:** Should s12's tips box get a fourth line saying each power source lights its wires in its own colour? **Header:** "s12 tip"
  - **Add the line (Recommended):** section C adds it, and the note says why.
  - **No tip:** the colours are left to explain themselves; C is dropped.
- **Q8 · Question:** During a brownout on a two-source stage, what should the wires do? **Header:** "Brownout"
  - **Keep colours, flicker (Recommended):** every wire keeps its source's colour and flickers as today; the over source shows by its red number and its arcs.
  - **Over source's wires red:** the overloaded source's wires turn red; red already means a fault, so it may read as a break.

**Card 3**

- **Q9 · Question:** No stage has more than two power sources yet; what colour should a fourth one's wires be if a stage ever has one? **Header:** "4th source"
  - **Decide when needed (Recommended):** until then a fourth reuses the colours in turn (the first's blue), and the stage's note must say so.
  - **Pick one now:** you name a fourth colour; the architect adds it to the table before A is built.

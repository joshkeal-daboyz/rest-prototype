ticket: 088a-source-colours-3d
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
On a stage with two or more power sources, each live wire glows and pulses in the colour of the feed `GridState.feedOf` says carries it (split lines coloured per third, battery-only stretches pale white), and each power source's overlay icon gets a ring in its slot's colour. One-feed stages look exactly as before.

## Does the branch do it?
Compared with `origin/main` (local `main` is behind, so `git diff main...` also shows 087's merge). The builder's commit aaefb02 touches only the six files section A lists. `src/core/sources.ts` and its export come from the architect's cut commits (c7d600d, b42865a), not from the builder.

- **A1, whose wire.** `src/render3d/sourcecolour.ts` `wireSource` reads only `powered` and `feedOf`. It returns `feed` with the slot from `feedSlots` (file order), `battery` when the line is powered but has no carrier, and `dead` when it is unpowered. `slotColour` wraps with `slot % 4`. Test: `sourcecolour.test.ts` "a line takes its carrier's slot in file order...". It uses five feeds listed out of id order (`zeta, alpha, mid, beta, omega`), so a sort by id would fail. It checks slot 3 is orange, slot 4 is slot 0's colour, the battery line is `battery` and `BATTERY_ONLY_COLOUR`, and the unpowered line is `dead` and draws nothing. The criterion is met. The fake state is typed with no city and no file, as asked.
- **A2, where two sources meet.** `wireSource` with `split` picks `L~a`, `L` or `L~b` by third of `t`. `linePosition` maps a point on a wire to a position along the line, counted from the line's `from` end, and handles `flip`. In `cityview.ts`, `splitIds` is built from `linesAround` (`around`). Test: "a split line's thirds take their own segment's carrier..." gives [0, 1, 1] across the thirds and covers a flipped wire through `linePosition`. Met.
- **A3, drawn.** In `drawLive`, each lit sample's glow takes `sourceColour(...).glow` at 0.55 times the brownout wobble. The pulse material is now white and each pulse instance takes its sample's `pulse` colour. `setColorAt` runs before `xrayOf(pulseMesh)`, so the x-ray copy shares `instanceColor`, and the glow x-ray already did. Battery stretches are pale white on a multi-feed map and slot 0 on a one-feed map (`sourceColour(..., multiFeed)`, covered in the A1 test). Dead stretches still draw black, gated by the same `on` test as before. The static tint, `controlcue.ts`, the brownout wobble and the cut cap in `lineFlow` are untouched. The builder did not raise any glow strength above 0.55. Met in code; the look is for Josh's eye (s12, s19, s01).
- **A4, brownout and the Relight.** The colour is applied inside the existing `on` and `lit.frac` gating, which still comes from `lineFlow` and `wholeFraction`, and it reads `state.feedOf`. The brownout wobble multiplies the coloured glow. Nothing about order, timing or input lock changed. There is no test, as the ticket says. Met.
- **A5, the source icon's ring.** `GlyphSpec.ring?` was added (`glyphs.ts`). `drawNodeGlyph` strokes a ring for `feed` when it is set, and the bolt is unchanged. `overlay.ts` sets the ring only when the puzzle has two or more feeds, using the same file-order filter as `puzzleFeeds`. It is drawn whether the source is live or not. Test: `overlay.test.ts` "on a map with two power sources each feed icon is ringed..." checks the one-feed fixture gives `[undefined]` and the two-feed fixture gives slot 0's and slot 1's `css`. Met.
- **A6, one-feed maps unchanged.** `SOURCE_COLOURS[0]` holds 0x4fd1ff and 0xe8fbff, today's `GLOW_COLOUR` and pulse colour. `GLOW_COLOUR` is removed and its value is read from slot 0. A white material times slot 0's pulse colour per instance gives the same pulse as before. Met.

**Tests.** I ran both changed files (`sourcecolour.test.ts` and `overlay.test.ts`, 2 workers): 27 passed. The two new `sourcecolour` cases take 34 ms. The slow case in `overlay.test.ts` (3.2 s, `loadCityView`) was already there and is not this branch's. The PR adds 3 test cases (ticket cap for A: 4; PR cap: 15). Each new case would fail on a broken criterion, and none of them only prints a report.

## Rule conflicts and risks
- None found against the hard rules. `src/grid/` and `src/night/` are untouched, there is no new dependency, and nothing in `src/ui/`, `src/play/`, `puzzles/`, `tools/` or `controlcue.ts` changed. The builder did not edit `src/core/`.
- "Nearest feed carries it" is kept: the renderer never works out a carrier and reads `feedOf` alone. "Dead branches show nothing" is kept: colour is looked up only for samples that are already `on`.
- Small risk, seen in code only (not run in a browser): a pulse whose sample segment's midpoint sits just past the lit edge gets `sampleCol[seg] === null` and falls back to slot 0's pulse colour. This happens at the Relight's leading edge and just before a standing cut. On a violet or green wire, that one pulse is the near-white cyan for a moment. The pulse colours are all near white, so it may not show.

## Must fix
none

## Could improve
1. `src/render3d/cityview.ts` `drawLive`: when `sampleCol[wp.seg]` is null for a pulse that has `travelled`, use the wire's own source at that point instead of slot 0. One way is to call `wireSource` at the pulse's position, or to reuse the nearest lit sample's colour. Then the leading pulse on a second source's wire never turns cyan.
2. `src/render3d/cityview.ts`: the `threeOf` one-liner (a `??` with a comma expression inside a `Map` lookup) is hard to read. A plain `if (!SOURCE_THREE.has(c)) SOURCE_THREE.set(...)` would read more easily. It is cosmetic.
3. `src/render3d/glyphs.ts`: the ring radius `22` and line width `3` are bare numbers. Named constants beside the glyph's other sizes would let Josh's by-eye tuning touch one place.

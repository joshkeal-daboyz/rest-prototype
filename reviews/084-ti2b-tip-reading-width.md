ticket: 084-ti2b-tip-reading-width
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
The three reading kinds (`feed-load`, `fuse-load`, `load-delta`) stop being shrunk to fit a square. They are drawn at the overlay label's own size in a box as wide as the text plus its halo, and that width is exposed as `tipIconWidth` so TI3 can size its canvas. Glyph kinds, `paintOverlay` and `drawOverlayLabel` stay as they are.

## Does the branch do it?
The diff against `origin/main` touches only `src/render3d/tipicon.ts` and `src/render3d/tipicon.test.ts`, the two files the ticket lists.

**Criterion 1, `tipIconWidth` and the unscaled reading.**
- `tipIconWidth(c, kind, size)` (tipicon.ts) returns `size` for any kind without label text. For a reading kind it measures the text in `FONT` on `c` (inside its own save/restore) and returns `Math.max(size, Math.ceil(w + LABEL_HALO_PX))`. The halo is 3 px, matching `drawOverlayLabel`'s `lineWidth = 3`. This is what the ticket asked for: whole px, never under `size`.
- `drawTipIcon` keeps its signature and centres on `tipIconWidth(...) / 2`.
- For a reading kind the scale is `min(1, size / LABEL_HEIGHT_PX)` with `LABEL_HEIGHT_PX = 15` (12 px font plus 3 px halo). `scale` is called only when that is below 1. At TI3's 22 px nothing is scaled, so the reading draws at the label's size. The ticket allows shrinking only when `size` is below the label's height, and that is the only case where it happens.
- The label's x is `-w/2` with `w` the bare text width. That is the same left edge as before (`-(w+3)/2 + 1.5`), so the text is centred in its box.
- Glyph kinds, the break and the goal star are unchanged apart from the centre, which equals `size / 2` for them because their width is `size`.

**Test for criterion 1.** TI2's first case is rewritten (1 rewritten, 0 added). At `size` 22 it checks that:
- every kind draws, and every mark stays inside `tipIconWidth × 22`;
- glyph kinds have width 22;
- reading kinds have width over 22 with the fake's measured 36 px text, call no `scale(`, and their text's left edge plus its width fits in the box;
- "2 of 3" and "+2" are written.

It would fail if the shrink came back, or if the width ignored the text. The rule is in the test's name.

**TI2's second case** is unchanged in the diff and passes. Its `-18` x still holds: `-36/2`. The non-reading path never calls `tipIconWidth`'s save/restore, so the breaker's call log is still equal to `drawNodeGlyph`'s.

**Criterion 2, the overlay untouched.** `glyphs.ts` and `cityview.ts` are not in the diff, so `paintOverlay` and `drawOverlayLabel` are unchanged.

**Run.** `npx vitest run --maxWorkers=2 src/render3d/tipicon.test.ts`: 2 passed, 24 ms.

## Rule conflicts and risks
- No hard-rule break. `src/grid/` and `src/night/` are not touched, there is no new dependency, no file outside the ticket's list, and no GDD rule changes.
- The test count is 1 rewritten case, within the cap. Nothing is report-only and no whole city is loaded.
- The width is now as wide as the text. Whether TI3's box lays it out without clipping is TI3's browser check (criterion 4), as the ticket says. It was not checked here.

## Must fix
none

## Could improve
1. `src/render3d/tipicon.test.ts`: the right-edge check `left + TEXT_W <= w + 0.5` leaves out the halo's right 1.5 px, so it is a little looser than the box's own sum. It still fails on the old shrink and on a width that ignores the text, so this is optional.
2. The fake's `measureText` gives 36 px for every string. A real "+2" in a 12 px font is about 14 px plus halo, under 22, so in the game `load-delta` stays 22 wide (the `max` holds). The ticket accepted "with the fake's measured text", so this is a note for TI3's browser check, not a defect.

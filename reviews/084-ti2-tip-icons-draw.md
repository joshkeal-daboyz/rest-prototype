ticket: 084-ti2-tip-icons-draw
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A new `drawTipIcon(c, kind, size)` in `src/render3d/tipicon.ts` that draws each `TipIcon` kind in its fixed look, centred and inside a `size` px square. It has to use the same functions `paintOverlay` uses: the label drawing becomes `drawOverlayLabel` and the break icon becomes `drawBreakIcon` in `glyphs.ts`, node kinds go through `drawNodeGlyph`, and the overlay looks the same as before. Two tests.

## Does the branch do it?
I diffed against `origin/main` (the local `main` is behind). The diff touches 4 files: `cityview.ts`, `glyphs.ts`, `tipicon.ts` (new) and `tipicon.test.ts` (new). All are in the ticket's file list.

**Criterion 1, `drawTipIcon`.** It is in `src/render3d/tipicon.ts`, with the signature the ticket gives.
- **Node kinds** go through `drawNodeGlyph`, which saves and restores its own state. Each uses one spec from `NODE_SPECS`, and the specs follow the ticket's list:
  - feed: live
  - breaker: open, live
  - timer: a breaker with a ring at a fixed hand (`TIMER_LOOK`)
  - switch: output 0
  - fusebox: whole; blown-fuse: broken
  - junction: whole; dead-junction: broken
  - battery: charge 0.5
  - building: a lit lamp; dead-lamp: a lamp with its fault mark
- **The other kinds** are drawn inside `save`/`restore` with translate and scale:
  - goal: `drawGoalStar`, no pill
  - break: `drawBreakIcon` with `sparking` on and `time` 0, so the sparks hold still
  - feed-load and fuse-load: "2 of 3" through `drawOverlayLabel`, shrunk to fit
  - load-delta: "+2", drawn the same way
- **Test.** `tipicon.test.ts` case 1 checks every kind in `TIP_ICONS`: each draws a stroke or fill, and every painted point and arc box falls inside [0, 30]. It also checks that feed-load writes "2 of 3" and load-delta writes "+2". This meets the criterion.
- **Fit sizes.** The `HALF_EXTENT` sizes are hand-tuned to each glyph's extent. I checked the timer by hand: at size 30 the glyph is drawn at 15.25. The ring radius is 0.66 × 15.25 ≈ 10.1, and the hand reaches 1.18 × r ≈ 11.9 from the centre, so it fits. Two limits of the test:
  - It marks text only at its anchor point, not its width.
  - It ignores stroke width.

  For the breaker's "OFF" text the 29.5 extent leaves room (about 11 px below centre, plus half the font). That is good enough for a 1-case check.

**Criterion 2, the same code as the overlay.** I compared each moved function with the deleted code line by line.
- **`drawBreakIcon`**: the same as the deleted block in `paintOverlay` (ALARM, width 3, `drawX(..., 8)`, the same four `hash01` sparks), with `k.x/k.y` renamed to `x/y`.
- **`drawGoalStar`**: the same as the deleted `starPath` plus the stroke and fill block of `drawGoalMarker`, in the same order. The caller still sets `globalAlpha` and draws the focus ring and the pill.
- **`drawTimerRing`**: the same as the deleted `drawTimerRing(c, o)`, with `o.x, o.y, o.size, o.ring, o.pulse ?? 0` and `TIMER_RING_R` now passed in. The call site passes the unpulsed `o.size`, as before. `"#f2ead7"` and `"rgba(10,12,18,0.85)"` became the constants `LABEL_INK` and `LABEL_HALO`, with the same values.
- **`drawClockGlyph`**: the same.
- **`drawOverlayLabel`**: the same calls per label as the old loop body, except that the six style settings now run on every call instead of once before the loop.

The one look change is that halo fix. In the old loop, `drawClockGlyph` left `strokeStyle` as the ink or red colour and `lineWidth` at 1.5. So every label drawn after a clock label got a thin, pale halo instead of the 3 px dark one. With the fix, those labels get the intended halo. I agree it is a fix and not a design change.

With no labels, the old code still set the six styles before the (empty) loop; the new code does not. `drawGoalMarker`, `drawGoalStar`, `drawGoalArrow` and `drawPill` each set every style they read, so nothing after the labels depended on those settings. `paintOverlay` otherwise draws as before.

**Test for criterion 2.** Case 2 checks that `drawTipIcon(c, "breaker", 30)` logs the same calls as `drawNodeGlyph` with the open, live breaker spec at (15, 15), and pins that spec. It also checks that the call log of "feed-load" contains `drawOverlayLabel`'s exact sequence. The breaker half is close to the implementation's own output. But it is exactly the check the ticket asked for, and it would fail if the spec, the centre or the route changed. The browser half (s06 screenshots, before and after) is for the main session and Josh. I ran no browser.

**Tests run.** `npx vitest run --maxWorkers=2 src/render3d/tipicon.test.ts`: 2 passed in 587 ms. Count: 2 added, as the ticket says.

**The points I was asked to judge.**
- **The extra moves** (`drawTimerRing`, `drawClockGlyph`, `drawGoalStar` into `glyphs.ts`) stay inside the ticket's files. They are what makes the timer and goal kinds "through the same functions `paintOverlay` calls", which criterion 2 and the TI goal ask for. The ticket names `overlay.ts` as the place for the goal star if it needed sharing; `glyphs.ts` is a better home, next to the other drawing code. This is not extra scope.
- **The label halo** is a fix to a leak, described above.
- **Relay and spring look like a switch.** `GlyphType` has no relay or spring type, and the overlay draws both with the switch glyph today. Drawing them any other way would break "the same as the overlay". The ticket's look list ("relay: live", "spring: live") is met.
- **Per-kind fit sizes** are explained in their comments and checked by case 1.

## Rule conflicts and risks
- No change to `src/grid/` or `src/night/`, no new dependency, nothing outside the listed files. `tipicon.ts` imports `../core/onboarding` (types) and `./overlay`'s constants, and `glyphs.ts` now imports `./motion` (no imports of its own) and a type from `./timerring`. Both stay in `src/render3d/` and `src/core/`.
- The numbers may read small in TI3's box. "2 of 3" in the 12 px font is about 35 px wide, so in a 22 px icon square it shrinks to about 0.58×, roughly a 7 px font. I did not check this in a browser; it is for TI3's browser check.
- `drawTipIcon` draws relay and spring the same as switch, so the `{relay}` and `{spring}` tokens TI4 adds will show a plain switch icon. This matches the screen, but the icon alone won't tell them apart.

## Must fix
none

## Could improve
1. The Interfaces section of `tickets/084-first-play.md` names only `drawOverlayLabel` and `drawBreakIcon` as added to `glyphs.ts`. The architect could add `drawTimerRing`, `drawClockGlyph` and `drawGoalStar` so the next reader knows they are shared.
2. `drawClockGlyph` is exported but only `drawOverlayLabel` calls it. It could stay module-private.
3. TI3 may want the number kinds to scale less (for example, let "2 of 3" run wider than the square, or use a larger `TIP_ICON_PX` for them) if they read too small in the box. That is TI3's call after the browser check, not this branch's.

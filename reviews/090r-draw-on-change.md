ticket: 090r-draw-on-change
assessment: doesn't meet
must-fix: 2

## What the ticket asked for, as I understood it
Ticket 090 section R: in Fastest only, `cityview.ts`'s `draw()` builds a change key each frame (camera, canvas size, `GridState` reference, Relight running, hover/highlight/focus, load preview, cue ids, models or circuit stood, test switches). If the key changed or a Relight is running, it draws everything. If only animations are alive, it draws at 15 a second (Q3). Otherwise it skips `drawLive`, `drawFx`, `gl.render` and the overlay. The decision is a pure `drawDue` with one test case. Fast and Sharp draw every frame, as they do now.

## Does the branch do it?
The branch (PR #184, head 27ee619) is one commit against `origin/main` that adds two files, `src/render3d/drawdue.ts` and `src/render3d/drawdue.test.ts`. Nothing imports `drawdue`. `src/render3d/cityview.ts` is unchanged: `draw()` (lines 1604-1716) still runs `drawLive`, `drawFx`, `gl.render` and the overlay's build and paint on every frame in every tier. The worktree `D:\rest-090r6` has no uncommitted changes, and no other worktree holds the wiring. The behaviour I was asked to judge (the overlay repainting at 15/s with `gl.render` skipped when only the idle pulse or a timer ring is alive) is not in the code, so I can't assess it. In-game the branch changes nothing.

- **AC1, when to draw (test).** Met as a helper. `drawdue.test.ts` has one case, "draws a change or the Relight at once, an animation at 15 a second, and nothing else never". It covers the ticket's three rows: a moved camera, a new state reference or a Relight is due at once; an animation alone is not due at 1/30 s and is due at 2/30 s; nothing alive is never due, even at +100 s. Each row would fail if the rule broke. It passed locally (1 test, 11 ms). The signature adds an `animating` argument, which the ticket allows ("or the builder's name"). The file is `drawdue.ts` where the ticket named `ondemand.ts`, which is harmless.
- **AC2, the Relight is whole.** In the helper, `next.relighting` makes every Relight frame due. In the view, nothing changed, so this is vacuously true. See Must fix 2 for the frame after the Relight ends.
- **AC3, seen.** Not met. With no wiring, `draw` cannot fall to about 0 ms before power in Fastest, and pulses are not limited to 15 a second. Josh would see no difference from main.
- **AC4, the Surface.** Depends on AC3.
- **Count.** 1 case added, within the 2 planned and the 15 cap.

**Missed redraw triggers (asked for).** None of these can be judged in the view yet, because no key is built there. For the wiring, these are the inputs that change the 3D scene without changing anything in the key as `DrawKey` defines it, so each must bump `rev` or be compared:
- the reach and fog moving with the camera (`updateReach`, lines 1136-1153); this is covered only if the reach is applied before the key is compared;
- `setRenderTest` (line 1726);
- `standCircuit()` and model loads, including the lighting re-apply at line 940;
- the window glow and dim at the Relight and at a brownout (`lampFlicker`, line 1472, an animation that must count as alive);
- the x-ray layers (`xrayOf` meshes, which follow hover and the cue);
- the fuse bolt and the brownout arcs and bursts in `drawFx` (alive through `fx.alive()`);
- `setInsets` (line 1736), which moves the rig;
- the overlay's own clock (`iconCtx.time`, the idle ring at lines 634-640, the timer rings), which the builder's split would have to treat as an overlay-only animation.

`DrawKey` compares the cue as a count (`cues`), not as ids. Two different cue sets of the same size would compare equal. This is usually covered because the state or the hover reference changes as well.

## Rule conflicts and risks
- No hard-rule break. The two files are in `src/render3d/`, which the ticket lists. `drawdue.ts` is pure, with no DOM, no timers and no imports. No `src/grid/` or `src/night/` change, no new dependency, no GDD rule touched.
- The split the builder describes (overlay at 15/s, `gl.render` skipped) would go against AC3's first bullet as worded ("`draw` falls to about 0 ms ... standing still before power") whenever the idle pulse is alive before power. The ticket's own Goal lists the idle pulse as an animation drawn at 15 a second, so even an unsplit build would not reach 0 ms there. If the split lands, that reading of AC3 should go to Josh, not be settled by the builder.

## Must fix
1. **`src/render3d/cityview.ts`: wire `drawDue` into `draw()` in Fastest only.** Build the key in place each frame from the inputs listed in the ticket, plus a `rev` bumped by the triggers listed above. Compute `animating` from the live layer's pulses, `fx.alive()`, brownout flicker, the cue's motion, and the overlay's idle pulse and timer rings. When nothing is due, skip `drawLive`, `drawFx`, `gl.render` and the overlay's build and paint, keeping `symbolList`, `icons`, `breaks` and `markers` from the last drawn frame. Leave Fast and Sharp drawing every frame. Expected effect: AC3 can be seen. Today the branch changes nothing in-game.
2. **`src/render3d/drawdue.ts`: compare `relighting` in `sameDrawKey`.** It is the only `DrawKey` field left out. When the Relight ends, `prev.relighting` is `true` and `next.relighting` is `false`. If nothing else changed, the frame is not due. The first frame after the Relight can then be skipped, and the scene and overlay stay on the Relight's last frame: the labels and `iconCtx.relighting` switch on `relightT === undefined` (lines 1679 and 1693). Whether a city shows this was not checked, because the view isn't wired yet. Expected effect: the end of the Relight is always due. If the case is wanted in the test, it fits as one more row of the existing case.

## Could improve
1. Compare the cue's ids, or bump `rev` when `cueLayer.update` writes new colours, instead of comparing their count.
2. Name the module `ondemand.ts` as the ticket says, or note the new name in the ticket's Files line, so P's and G1b's "must not" lists stay true.

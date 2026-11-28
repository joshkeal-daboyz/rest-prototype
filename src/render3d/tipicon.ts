/**
 * The tips box's icons (ticket 084 TI2; Josh, 28 Nov 2026: "The real on-screen icons"): one function draws a `TipIcon` on any 2D context through the same glyph functions `paintOverlay`
 * calls, so the box and the screen cannot drift apart. Each kind has one fixed look (the ticket's list). Pure drawing: no DOM, no state, no input.
 */
import type { TipIcon } from "../core/onboarding";
import { drawBreakIcon, drawGoalStar, drawNodeGlyph, drawOverlayLabel, drawTimerRing, FONT, type GlyphContext, type GlyphSpec } from "./glyphs";
import { GOAL_STAR_R_PX, TIMER_RING_R } from "./overlay";

const SPEC: GlyphSpec = { type: "feed", live: true, closed: false, selected: 0, broken: false, lit: false, target: false, charge: 0, faulted: false };
function spec(over: Partial<GlyphSpec>): GlyphSpec {
  return { ...SPEC, ...over };
}

/** A fixed hand and closed share for the timer's ring: closed for a third of the turn, the hand a quarter in. */
const TIMER_LOOK = { closedEnd: (Math.PI * 2) / 3, hand: Math.PI / 2, label: null } as const;

/** The overlay spec each node kind draws with. */
const NODE_SPECS: Partial<Record<TipIcon, GlyphSpec>> = {
  feed: spec({ type: "feed" }),
  breaker: spec({ type: "breaker", closed: false }),
  timer: spec({ type: "breaker", closed: true }),
  switch: spec({ type: "switch" }),
  relay: spec({ type: "switch" }),
  spring: spec({ type: "switch" }),
  fusebox: spec({ type: "fusebox" }),
  "blown-fuse": spec({ type: "fusebox", live: false, broken: true }),
  junction: spec({ type: "junction" }),
  "dead-junction": spec({ type: "junction", live: false, broken: true }),
  battery: spec({ type: "battery", live: false, charge: 0.5 }),
  building: spec({ type: "lamp", lit: true }),
  "dead-lamp": spec({ type: "lamp", live: false, faulted: true }),
};

/** The text a number kind writes. */
const LABEL_TEXT: Partial<Record<TipIcon, string>> = { "feed-load": "2 of 3", "fuse-load": "2 of 3", "load-delta": "+2" };

/** Half the width of what each node glyph draws, in the glyph's own 30 px units, strokes and text included: the glyph is scaled so this just fits half the square. */
const HALF_EXTENT: Partial<Record<TipIcon, number>> = {
  feed: 16.5,
  breaker: 29.5,
  timer: 29.5,
  switch: 23,
  relay: 23,
  spring: 23,
  fusebox: 15.5,
  "blown-fuse": 15.5,
  junction: 9,
  "dead-junction": 12.5,
  battery: 25.5,
  building: 17,
  "dead-lamp": 10,
};

/** The share of the square a number's text may fill. */
const TEXT_FIT = 0.92;
/** Half the width of the break icon's sparks and X in px, strokes included. */
const BREAK_HALF_PX = 19;
/** Half the width of the goal star with its dark edge in px. */
const STAR_HALF_PX = GOAL_STAR_R_PX + 3;

/** The `size` the node glyph of `kind` is drawn at inside a `size` px square (`drawNodeGlyph`'s size argument). */
export function tipGlyphSize(kind: TipIcon, size: number): number {
  return (size * 15) / (HALF_EXTENT[kind] ?? 15);
}

/** The spec a node kind is drawn with, or null for a kind that is not a node. */
export function tipIconSpec(kind: TipIcon): GlyphSpec | null {
  return NODE_SPECS[kind] ?? null;
}

/** The text of a number kind, or null. */
export function tipLabelText(kind: TipIcon): string | null {
  return LABEL_TEXT[kind] ?? null;
}

/**
 * Draw `kind` centred at (size / 2, size / 2) inside a `size` px square on `c`, nothing outside it. Sets and restores its own styles. A node kind is `drawNodeGlyph` with the overlay's spec;
 * a number is `drawOverlayLabel`, shrunk to fit; the break is `drawBreakIcon` with its sparks frozen; the goal is `drawGoalStar`.
 */
export function drawTipIcon(c: GlyphContext, kind: TipIcon, size: number): void {
  const cx = size / 2;
  const cy = size / 2;
  const node = NODE_SPECS[kind];
  if (node) {
    const s = tipGlyphSize(kind, size);
    drawNodeGlyph(c, node, cx, cy, s);
    if (kind === "timer") {
      c.save();
      drawTimerRing(c, cx, cy, s, TIMER_LOOK, 0, TIMER_RING_R);
      c.restore();
    }
    return;
  }
  c.save();
  const text = LABEL_TEXT[kind];
  if (text !== undefined) {
    c.font = FONT;
    const w = c.measureText(text).width + 3;
    const k = Math.min(1, (size * TEXT_FIT) / w);
    c.translate(cx, cy);
    c.scale(k, k);
    drawOverlayLabel(c, text, -w / 2 + 1.5, 0, false);
  } else if (kind === "break") {
    const k = size / 2 / BREAK_HALF_PX;
    c.translate(cx, cy);
    c.scale(k, k);
    drawBreakIcon(c, 0, 0, true, 0);
  } else if (kind === "goal") {
    const k = size / 2 / STAR_HALF_PX;
    c.translate(cx, cy);
    c.scale(k, k);
    drawGoalStar(c, 0, 0, GOAL_STAR_R_PX, false);
  }
  c.restore();
}

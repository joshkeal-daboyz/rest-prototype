/**
 * The overlay's icons and break icons for a city puzzle (ticket 081 E1, E4). Pure: no three, no DOM. It lays out one icon per component, and a break icon at each readable cut, from the converted puzzle, the grid state and a projection the caller passes in. No lines: the 3D wires show live and dead (E4). The glyphs the icons are drawn with are `src/render/glyphs.ts`'s
 * (`glyphSpec` gives each icon's drawing). The state reads by shape (guide chapter 12): a breaker's
 * lever, a switch's chevron, a fuse box's snapped bar, a lamp's bulb and rays, a target's star and a cut's sparks.
 */

import type { CityCircuitLayer } from "../core/cityplan";
import { SCENERY_BUILDING_LOAD, type CityNodePlace, type CityPuzzleConverted } from "../core/citycircuit";
import { buildingNames, type GridNode } from "../core";
import type { SymbolAnchor, SymbolKind } from "../core/onboarding";
import type { Rect } from "./maprender";
import type { GridState } from "../grid";
import type { LoadPreview } from "../core/preview";
import type { GlyphSpec, GlyphType } from "./glyphs";
import { GROUND_POLE_ATTACH_UP_M, type GroundPoleKey } from "../core/powerpoles";
import { nodeLook, type NodeLook } from "./look";
import { slotColour } from "./sourcecolour";
import { timerNextShows, timerRing, type TimerRing } from "./timerring";

/** An icon's nudge, in CSS px, when it sits closer than its own size to an earlier one. */
export const OVERLAY_NUDGE = 14;
/** The least a hit circle is across, in CSS px (the touch-target floor), at every zoom. */
export const OVERLAY_HIT_PX = 44;
/** An icon's size range in CSS px; it grows with the zoom between them. */
export const OVERLAY_ICON_MIN_PX = 24;
export const OVERLAY_ICON_MAX_PX = 40;
/**
 * 081 W3: where a node on a ground pole stands, in metres: the top of its pole model's wire attachments (`GROUND_POLE_ATTACH_UP_M`), where the wire meets the pole. A pole whose model is not a ground pole (the feed's
 * pick) or not in the layer's `poleModels` has no such height here and gets `OVERLAY_POLE_Y_M`.
 */
export function poleTopM(layer: Pick<CityCircuitLayer, "poleModels">, poleId: string): number {
  const up = GROUND_POLE_ATTACH_UP_M[layer.poleModels[poleId] as GroundPoleKey];
  return up ? Math.max(up[0], up[1], up[2]) : OVERLAY_POLE_Y_M;
}

/** Where a node on a pole, a lamp post or a roof stands above the ground, in metres, when its place has no height of its own. */
export const OVERLAY_POLE_Y_M = 7;
export const OVERLAY_POST_Y_M = 3;

/** Fills `out` with the screen point (CSS px) of a world point in metres and returns true; returns false when the point is behind the camera. */
export type Project = (x_m: number, y_m: number, z_m: number, out: { x: number; y: number }) => boolean;

export interface OverlayContext {
  /** The city's circuit layer (stage 6): where every pole, span, drop and post is. */
  readonly layer: CityCircuitLayer;
  /** The canvas size, CSS px. A point outside it is off screen. */
  readonly width: number;
  readonly height: number;
  /** Seconds, for the pulse phase and the brownout flicker. */
  readonly time: number;
  /** CSS px per metre at the camera's focus; sizes the icons. Default: the minimum size. */
  readonly pxPerMetre?: number;
  /** 081 TB3: a timed breaker's flip pulse, 0 to 1 (see `createFlipTracker`). Absent reads as 0. */
  readonly pulseOf?: (id: string, closed: boolean, clock: number | null, time: number) => number;
  /** 084 B: the id under the pointer; its icon gets no idle pulse. */
  readonly hover?: string | null;
  /** 084 B: the Relight is running; no icon pulses and every goal marker is steady. */
  readonly relighting?: boolean;
}

// ---- 084 B: the idle pulse and the goal markers (Josh, 28 Nov 2026, on cards: "Idle pulse (Recommended)", "Marker over building (Recommended)"). Tune by eye. ----

/** A goal marker's point stands this far above the projected top of its building, CSS px. */
export const GOAL_MARKER_UP_PX = 30;
/** An edge arrow's point stands this far inside the free area's edge, CSS px. */
export const GOAL_ARROW_INSET_PX = 30;
/** A dark goal's pulse cycle, seconds. */
export const GOAL_PULSE_S = 1.6;
/** The marker's star radius, CSS px, at pulse 0.5. */
export const GOAL_STAR_R_PX = 10;
/** A goal's name pill: its height, its gap under the star, its side padding and the width it is taken to have per character (the pure test cannot measure text; a little wide is safe). CSS px. */
export const GOAL_PILL_H_PX = 20;
export const GOAL_PILL_GAP_PX = 4;
export const GOAL_PILL_PAD_PX = 16;
export const GOAL_CHAR_PX = 7;
/** The star's largest radius, CSS px (a lit goal's). */
export const GOAL_STAR_MAX_R_PX = GOAL_STAR_R_PX * 1.15;
/** An edge arrow's hit circle across, CSS px (for `goalArrowAt`). */
export const GOAL_ARROW_HIT_PX = 44;
/** A breaker's or switch's idle pulse cycle, seconds. */
export const IDLE_PULSE_S = 2.4;
/** The idle ring: its radius as a share of the icon's size, its stroke width and its alpha range (so it breathes, never flashes). */
export const IDLE_RING_R = 0.72;
export const IDLE_RING_WIDTH_PX = 2;
export const IDLE_RING_ALPHA_MIN = 0.12;
export const IDLE_RING_ALPHA_MAX = 0.55;
/** The ring a callout or guide step's `focus` gets: steady and brighter. */
export const FOCUS_RING_R = 0.85;
export const FOCUS_RING_WIDTH_PX = 3.5;

/** 0 to 1 and back over `period` seconds, starting at 0. */
export function breath(time: number, period: number): number {
  return 0.5 - 0.5 * Math.cos((time / period) * Math.PI * 2);
}

export interface OverlayIcon {
  readonly id: string;
  readonly type: GlyphType;
  readonly x: number;
  readonly y: number;
  /** Drawn size, px across. */
  readonly size: number;
  /** Hit circle diameter, px: at least `OVERLAY_HIT_PX`. */
  readonly hit: number;
  /** The state `look.ts` gives the 3D view. */
  readonly look: NodeLook;
  /** What `drawNodeGlyph` draws. */
  readonly spec: GlyphSpec;
  /** 081 TB3: a timed breaker's ring; absent on every other icon. */
  readonly ring?: TimerRing;
  /** 081 TB3: the timed breaker's flip pulse, 0 to 1; absent on every other icon. */
  readonly pulse?: number;
  /** 084 B: the idle pulse, 0 to 1, on a breaker without a timer and a switch (a relay only while current reaches it); absent on the hovered icon, on every icon in the Relight and on every other type. */
  readonly idle?: number;
}

/** A break icon over a damaged cable's cut span (E4). */
export interface OverlayBreak {
  readonly faultId: string;
  readonly lineId: string;
  readonly x: number;
  readonly y: number;
  /** Hit circle diameter, px: at least `OVERLAY_HIT_PX`. */
  readonly hit: number;
  /** Sparks only while current reaches the break. */
  readonly sparking: boolean;
}

export interface World {
  x: number;
  y: number;
  z: number;
}

function iconSize(ctx: OverlayContext): number {
  const s = (ctx.pxPerMetre ?? 0) * 2.5;
  return s < OVERLAY_ICON_MIN_PX ? OVERLAY_ICON_MIN_PX : s > OVERLAY_ICON_MAX_PX ? OVERLAY_ICON_MAX_PX : s;
}

/** The world point of a node's place, or null if the layer does not hold it. */
export function placePoint(place: CityNodePlace, layer: CityCircuitLayer, out: World): boolean {
  if ("pole" in place) {
    for (const p of layer.poles) if (p.id === place.pole) return (out.x = p.x_m), (out.y = poleTopM(layer, p.id)), (out.z = p.z_m), true;
    return false;
  }
  if ("building" in place) {
    for (const d of layer.drops) if (d.building === place.building) return (out.x = d.x_m), (out.y = d.y_m), (out.z = d.z_m), true;
    return false;
  }
  if ("roof" in place) {
    for (const r of layer.roofs ?? []) if (r.id === place.roof) return (out.x = r.x_m), (out.y = r.deck_y_m), (out.z = r.z_m), true;
    return false;
  }
  for (const p of layer.posts) if (p.span === place.post) return (out.x = p.x_m), (out.y = OVERLAY_POST_Y_M), (out.z = p.z_m), true;
  return false;
}

function specOf(n: GridNode, state: GridState, look: NodeLook, targets: ReadonlySet<string>, ring?: string): GlyphSpec {
  const bs = n.type === "battery" ? state.batteries.get(n.id) : undefined;
  return {
    type: n.type,
    live: look.live,
    closed: look.closed ?? false,
    selected: look.selected ?? 0,
    broken: look.faulted && (n.type === "fusebox" || n.type === "junction"),
    lit: look.lit,
    target: n.type === "lamp" && targets.has(n.id),
    charge: bs && bs.capacity > 0 ? bs.charge / bs.capacity : 0,
    faulted: look.faulted && n.type !== "fusebox" && n.type !== "junction",
    ...(ring ? { ring } : {}),
  };
}

/**
 * One icon per component of the puzzle, in the file's order. An icon whose point is behind the camera or off screen is omitted; the rest keep their place, and a later
 * icon closer than the icon size to an earlier one is nudged by `OVERLAY_NUDGE` away from it (neither is dropped).
 */
export function overlayIcons(converted: CityPuzzleConverted, state: GridState, project: Project, ctx: OverlayContext): OverlayIcon[] {
  const puzzle = converted.puzzle;
  const targets = new Set<string>(puzzle.target ?? []);
  const feedIds = puzzle.nodes.filter((n) => n.type === "feed").map((n) => n.id);
  const size = iconSize(ctx);
  const hit = size < OVERLAY_HIT_PX ? OVERLAY_HIT_PX : size;
  const w: World = { x: 0, y: 0, z: 0 };
  const s = { x: 0, y: 0 };
  const out: OverlayIcon[] = [];
  for (const n of puzzle.nodes) {
    const place = converted.places[n.id];
    if (!place || !placePoint(place, ctx.layer, w)) continue;
    if (!project(w.x, w.y, w.z, s)) continue;
    if (s.x < 0 || s.y < 0 || s.x > ctx.width || s.y > ctx.height) continue;
    let x = s.x;
    let y = s.y;
    for (const o of out) {
      const dx = x - o.x;
      const dy = y - o.y;
      const d = Math.hypot(dx, dy);
      if (d >= size) continue;
      if (d === 0) x += OVERLAY_NUDGE;
      else {
        x += (dx / d) * OVERLAY_NUDGE;
        y += (dy / d) * OVERLAY_NUDGE;
      }
      break;
    }
    const look = nodeLook(state, n.id);
    const spec = specOf(n, state, look, targets, n.type === "feed" && feedIds.length >= 2 ? slotColour(feedIds.indexOf(n.id)).css : undefined);
    const readout = n.type === "breaker" && n.timer ? state.timers.get(n.id) : undefined;
    if (n.type === "breaker" && n.timer && readout) {
      out.push({ id: n.id, type: n.type, x, y, size, hit, look, spec, ring: timerRing(n.timer, readout, state.clock), pulse: ctx.pulseOf?.(n.id, readout.closed, state.clock, ctx.time) ?? 0 });
    } else {
      const throwable = (n.type === "breaker" && !n.timer) || (n.type === "switch" && (!n.relay || look.live));
      if (throwable && !ctx.relighting && ctx.hover !== n.id) out.push({ id: n.id, type: n.type, x, y, size, hit, look, spec, idle: breath(ctx.time, IDLE_PULSE_S) });
      else out.push({ id: n.id, type: n.type, x, y, size, hit, look, spec });
    }
  }
  return out;
}

/** 084 L-2: a scenery building's bulb is drawn at this multiple of the icon size ("Same bulb, same size"; Josh may tune it by eye). */
export const SCENERY_ICON_SCALE = 1;

/** 084 L: a bulb on a building the conversion wired to the job but that is no file lamp. Not an `OverlayIcon`: no hit circle, no number, no ring and no symbol anchor. */
export interface OverlaySceneryIcon {
  readonly building: string;
  readonly lamp: string;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly spec: GlyphSpec;
}

/** 084 L: the drop point of each building in `converted.scenery` that the layer holds a drop for and no file lamp stands on. Found once per circuit build. */
export function sceneryDrops(converted: CityPuzzleConverted, layer: CityCircuitLayer): Map<string, World> {
  const out = new Map<string, World>();
  const scenery = converted.scenery;
  if (!scenery) return out;
  const onBuilding = new Set<string>();
  for (const p of Object.values(converted.places)) if ("building" in p) onBuilding.add(p.building);
  for (const building of Object.keys(scenery)) {
    if (onBuilding.has(building)) continue;
    const w: World = { x: 0, y: 0, z: 0 };
    if (placePoint({ building }, layer, w)) out.set(building, w);
  }
  return out;
}

/**
 * 084 L: one bulb per scenery building, in `converted.scenery`'s order, at its drop, looking like its hidden lamp (lit while it draws, hollow while it does not). None for a
 * building with no drop or whose point is behind the camera or off the canvas. One closer than its size to a file icon or an earlier bulb is nudged by `OVERLAY_NUDGE`.
 * `drops` is the cached `sceneryDrops`; without it they are found here.
 */
export function overlaySceneryIcons(converted: CityPuzzleConverted, state: GridState, project: Project, ctx: OverlayContext, icons: readonly OverlayIcon[], drops: ReadonlyMap<string, World> = sceneryDrops(converted, ctx.layer)): OverlaySceneryIcon[] {
  const out: OverlaySceneryIcon[] = [];
  const scenery = converted.scenery;
  if (!scenery) return out;
  const size = iconSize(ctx) * SCENERY_ICON_SCALE;
  const s = { x: 0, y: 0 };
  for (const [building, lamp] of Object.entries(scenery)) {
    const w = drops.get(building);
    if (!w || !project(w.x, w.y, w.z, s)) continue;
    if (s.x < 0 || s.y < 0 || s.x > ctx.width || s.y > ctx.height) continue;
    let x = s.x;
    let y = s.y;
    const nudge = (o: { x: number; y: number }): boolean => {
      const dx = x - o.x;
      const dy = y - o.y;
      const d = Math.hypot(dx, dy);
      if (d >= size) return false;
      if (d === 0) x += OVERLAY_NUDGE;
      else {
        x += (dx / d) * OVERLAY_NUDGE;
        y += (dy / d) * OVERLAY_NUDGE;
      }
      return true;
    };
    if (!icons.some(nudge)) out.some(nudge);
    const look = nodeLook(state, lamp);
    out.push({ building, lamp, x, y, size, spec: { type: "lamp", live: look.live, closed: false, selected: 0, broken: false, lit: look.lit, target: false, charge: 0, faulted: false } });
  }
  return out;
}

/** The icon whose hit circle holds (x, y), nearest first, or null. */
export function overlayHit(icons: readonly OverlayIcon[], x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const o of icons) {
    const d = Math.hypot(x - o.x, y - o.y);
    if (d <= o.hit / 2 && d < bestD) {
      best = o.id;
      bestD = d;
    }
  }
  return best;
}

/** The break whose hit circle holds (x, y), nearest first, giving its line id, or null (E4). The caller tests icons first. */
export function overlayBreakHit(breaks: readonly OverlayBreak[], x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const b of breaks) {
    const d = Math.hypot(x - b.x, y - b.y);
    if (d <= b.hit / 2 && d < bestD) {
      best = b.lineId;
      bestD = d;
    }
  }
  return best;
}

/**
 * One break icon per damaged-cable fault whose fault is readable ("Only when readable"), at the projection of the cut span's point (`cutAt`, metres, null if unknown).
 * Omitted behind the camera or off screen; sparks only while the line is live and sparking. A repaired fault is gone from `state.faults`, so it has none.
 */
export function overlayBreaks(converted: CityPuzzleConverted, state: GridState, cutAt: (spanId: string) => World | null, project: Project, ctx: OverlayContext): OverlayBreak[] {
  const s = { x: 0, y: 0 };
  const hit = Math.max(iconSize(ctx), OVERLAY_HIT_PX);
  const out: OverlayBreak[] = [];
  for (const f of state.faults) {
    if (f.kind !== "damaged-cable" || !state.readableFaults.has(f.id)) continue;
    const span = converted.cuts[f.id];
    const at = span === undefined ? null : cutAt(span);
    if (!at || !project(at.x, at.y, at.z, s)) continue;
    if (s.x < 0 || s.y < 0 || s.x > ctx.width || s.y > ctx.height) continue;
    out.push({ faultId: f.id, lineId: f.at, x: s.x, y: s.y, hit, sparking: state.powered.has(f.at) && state.sparking.has(f.at) });
  }
  return out;
}

// ---- the numbers by the icons (ticket 081 V3) ----

/** One number drawn beside an icon: `x`, `y` is its left-middle point, CSS px. */
export interface OverlayLabel {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly red: boolean;
  /** 081 TB3: the number is the clock's next flip, drawn with a small clock glyph before it. */
  readonly clock?: boolean;
  /** 084 B: which symbol this number is (feed-load, fuse-load, load-delta) and its icon's node id (a break's fault id), for `overlaySymbols`. Absent on a battery's seconds. */
  readonly kind?: SymbolKind;
  readonly id?: string;
}

/** The gap between an icon's edge and its number, CSS px. */
export const OVERLAY_LABEL_GAP = 4;
/** A battery's load change stands this far right of its seconds, CSS px. */
export const BATTERY_DELTA_DX = 34;
/** A timed breaker's ring stands this far out from its icon's centre, as a share of the icon's size. */
export const TIMER_RING_R = 0.66;

/** A signed change: "+3", "−2" (a true minus), "0". */
export function signedDelta(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0";
}

/**
 * The numbers by the icons. Fuse boxes with a rating (`ratings`: node id -> rating) read "<fuseLoad> of <rating>" and feeds with a capacity "<load> of <capacity>", red when over; both are drawn always (during the
 * Relight too), as they state what is lit. A fuse label's red (`load > rating`) is a guard that cannot show in play: the grid blows a fuse whose load passes its rating in the same settle, and a blown fuse reads
 * "0 of y", so the red shows only on a state the grid did not make. The feed's red (`over`) is real. The preview's `delta` is drawn by each breaker, switch and readable break, red when `over`; a plain zero is not drawn. No preview, or `relighting`, draws no preview numbers.
 */
export function overlayLabels(icons: readonly OverlayIcon[], breaks: readonly OverlayBreak[], preview: LoadPreview | null, state: GridState, ratings: ReadonlyMap<string, number>, relighting = false, hover: string | null = null, loads: ReadonlyMap<string, number> = new Map()): OverlayLabel[] {
  const out: OverlayLabel[] = [];
  for (const o of icons) {
    const x = o.x + o.size / 2 + OVERLAY_LABEL_GAP;
    if (o.type === "fusebox") {
      const rating = ratings.get(o.id);
      if (rating !== undefined) {
        const load = state.fuseLoad.get(o.id) ?? 0;
        out.push({ text: `${load} of ${rating}`, x, y: o.y, red: load > rating, kind: "fuse-load", id: o.id });
      }
    } else if (o.type === "feed") {
      const f = state.feeds.get(o.id);
      if (f && f.capacity !== null) out.push({ text: `${f.load} of ${f.capacity}`, x, y: o.y, red: f.over, kind: "feed-load", id: o.id });
    } else if (o.type === "lamp") {
      // 098 B1: a lamp's load, always (the Relight too), never red, no symbol kind.
      const load = loads.get(o.id);
      if (load !== undefined) out.push({ text: String(load), x, y: o.y, red: false });
    } else if (o.ring) {
      // 081 TB3: a timed breaker's number is its next flip's, shown hovered and in the last 3 s, from an entry that is exact (see `timerNextExact`), marked as the clock's.
      if (!preview || relighting || !timerNextShows(o.id, hover, state.timers, state.clock)) continue;
      const e = preview.get(o.id);
      if (e && (e.delta !== 0 || e.over)) out.push({ text: signedDelta(e.delta), x: x + o.size * 0.18, y: o.y, red: e.over, clock: true, kind: "load-delta", id: o.id });
    } else if (o.type === "breaker" || o.type === "switch") {
      pushPreview(out, preview, relighting, o.id, x, o.y);
    } else if (o.type === "battery") {
      // 081 BC3: the seconds it would light (read live from the state, so it counts down), then the entry's change when it is not a plain zero.
      const e = preview && !relighting ? preview.get(o.id) : undefined;
      const b = state.batteries.get(o.id);
      if (!e || !b) continue;
      out.push({ text: `${Math.ceil(b.charge)} s`, x, y: o.y, red: false });
      if (e.delta !== 0 || e.over) out.push({ text: signedDelta(e.delta), x: x + BATTERY_DELTA_DX, y: o.y, red: e.over, kind: "load-delta", id: o.id });
    }
  }
  for (const k of breaks) pushPreview(out, preview, relighting, k.faultId, k.x + 8 + OVERLAY_LABEL_GAP, k.y);
  return out;
}

/** 098 B2: each scenery bulb's own share, `SCENERY_BUILDING_LOAD`, at the same gap as every other icon's number. No kind: it is no symbol. */
export function sceneryLabels(bulbs: readonly OverlaySceneryIcon[]): OverlayLabel[] {
  return bulbs.map((b) => ({ text: String(SCENERY_BUILDING_LOAD), x: b.x + b.size / 2 + OVERLAY_LABEL_GAP, y: b.y, red: false }));
}

function pushPreview(out: OverlayLabel[], preview: LoadPreview | null, relighting: boolean, id: string, x: number, y: number): void {
  if (!preview || relighting) return;
  const e = preview.get(id);
  if (!e || (e.delta === 0 && !e.over)) return;
  out.push({ text: signedDelta(e.delta), x, y, red: e.over, kind: "load-delta", id });
}

// ---- 084 B: goal markers ----

/** One target building's marker. On screen: the star's point. Off the free area: the edge arrow's point and its direction. */
export interface GoalMarker {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly onScreen: boolean;
  /** 0 to 1; a dark goal breathes on `GOAL_PULSE_S`, a lit one (and every goal in the Relight) is 1. */
  readonly pulse: number;
  /** The arrow's direction in radians (`atan2(dy, dx)`, y down); 0 on an on-screen marker. */
  readonly angle: number;
}

const namesOf = new WeakMap<object, ReadonlyMap<string, string>>();

/** The generic name of every visible file lamp of a converted puzzle (084 A1's `buildingNames`; the conversion's hidden scenery lamps are left out). Cached per puzzle. */
export function goalNames(converted: CityPuzzleConverted): ReadonlyMap<string, string> {
  let names = namesOf.get(converted);
  if (!names) {
    const hidden = new Set(converted.hidden ?? []);
    names = buildingNames(converted.puzzle.target, converted.puzzle.priority, converted.puzzle.nodes.filter((n) => n.type === "lamp" && !hidden.has(n.id)).map((n) => n.id));
    namesOf.set(converted, names);
  }
  return names;
}

/**
 * Where each target lamp's marker hangs, in metres: the centre of its building's footprint at its roof height (a `{ building }` lamp, or a `{ roof }` lamp's mast's building); a lamp on a pole or post
 * has its own place's point. `buildings` are the plan's buildings (5 m cells), `roofM` each building's roof height. Computed once per puzzle.
 */
export function goalSpots(
  converted: CityPuzzleConverted,
  layer: CityCircuitLayer,
  buildings: readonly { readonly id: string; readonly cells: readonly { readonly i: number; readonly j: number }[] }[],
  roofM: (buildingId: string) => number,
): Map<string, World> {
  const out = new Map<string, World>();
  for (const id of converted.puzzle.target ?? []) {
    const place = converted.places[id];
    if (!place) continue;
    const base = "building" in place ? place.building : "roof" in place ? (layer.roofs ?? []).find((r) => r.id === place.roof)?.building : undefined;
    const b = base === undefined ? undefined : buildings.find((x) => x.id === base);
    if (b && b.cells.length > 0) {
      let cx = 0;
      let cz = 0;
      for (const c of b.cells) {
        cx += (c.i + 0.5) * 5;
        cz += (c.j + 0.5) * 5;
      }
      out.set(id, { x: cx / b.cells.length, y: roofM(b.id), z: cz / b.cells.length });
      continue;
    }
    const w: World = { x: 0, y: 0, z: 0 };
    if (placePoint(place, layer, w)) out.set(id, w);
  }
  return out;
}

/**
 * One marker per target lamp that has a spot, in `target` order. The point is `GOAL_MARKER_UP_PX` above the projected spot. Inside `free` (the canvas less the HUD's insets) it is on screen; otherwise it is clamped
 * `GOAL_ARROW_INSET_PX` inside `free`'s edge on the line from `free`'s centre toward the spot. A point behind the camera is one `project` returns false for: it must still fill `out` with the point's
 * perspective-divided position, which for a point behind the camera is mirrored through the screen centre, so the direction is flipped back here. A goal is lit when it is in `state.lit` and the section is not
 * browned out; a dark one pulses, a lit one and every goal in the Relight is steady at 1.
 */
export function goalMarkers(converted: CityPuzzleConverted, state: GridState, spots: ReadonlyMap<string, World>, project: Project, ctx: OverlayContext, free: Rect): GoalMarker[] {
  const names = goalNames(converted);
  const out: GoalMarker[] = [];
  const s = { x: 0, y: 0 };
  const cx = (free.left + free.right) / 2;
  const cy = (free.top + free.bottom) / 2;
  for (const id of converted.puzzle.target ?? []) {
    const spot = spots.get(id);
    const name = names.get(id);
    if (!spot || name === undefined) continue;
    const lit = state.lit.has(id) && !state.brownout;
    const pulse = lit || ctx.relighting ? 1 : breath(ctx.time, GOAL_PULSE_S);
    s.x = cx;
    s.y = cy;
    const front = project(spot.x, spot.y, spot.z, s);
    const py = s.y - GOAL_MARKER_UP_PX;
    // Josh, 28 Nov 2026, on a card: "Never under the HUD (Recommended)": on screen only when the whole marker, star and name pill, fits in the free area.
    const half = Math.max(GOAL_STAR_MAX_R_PX, (name.length * GOAL_CHAR_PX + GOAL_PILL_PAD_PX) / 2);
    if (front && s.x - half >= free.left && s.x + half <= free.right && py - GOAL_STAR_MAX_R_PX - GOAL_PILL_GAP_PX - GOAL_PILL_H_PX >= free.top && py + GOAL_STAR_MAX_R_PX <= free.bottom) {
      out.push({ id, name, x: s.x, y: py, onScreen: true, pulse, angle: 0 });
      continue;
    }
    // Behind the camera the projection is mirrored through the canvas centre, so flip around that.
    let dx = front ? s.x - cx : ctx.width / 2 - s.x;
    let dy = front ? py - cy : ctx.height / 2 - s.y;
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) {
      dx = 0;
      dy = 1;
    }
    const hx = Math.max((free.right - free.left) / 2 - GOAL_ARROW_INSET_PX, 1);
    const hy = Math.max((free.bottom - free.top) / 2 - GOAL_ARROW_INSET_PX, 1);
    const t = Math.min(dx === 0 ? Infinity : hx / Math.abs(dx), dy === 0 ? Infinity : hy / Math.abs(dy));
    out.push({ id, name, x: cx + dx * t, y: cy + dy * t, onScreen: false, pulse, angle: Math.atan2(dy, dx) });
  }
  return out;
}

/** The lamp id of the edge arrow whose hit circle holds (x, y), or null. */
export function goalArrowHit(markers: readonly GoalMarker[], x: number, y: number): string | null {
  for (const m of markers) if (!m.onScreen && Math.hypot(x - m.x, y - m.y) <= GOAL_ARROW_HIT_PX / 2) return m.id;
  return null;
}

// ---- 084 B: where each drawn symbol stands ----

/**
 * The symbols of one frame, in draw order (breaks, icons, numbers, goal markers), each classified by `SymbolKind`'s doc (`src/core/onboarding.ts`). Only what was drawn is reported, so an unreadable
 * fault (no break icon, no `faulted` look) never is. A target lamp's own icon is not a `building`: its goal marker stands for it. `nodes` is the file's nodes by id.
 */
export function overlaySymbols(nodes: ReadonlyMap<string, GridNode>, icons: readonly OverlayIcon[], breaks: readonly OverlayBreak[], labels: readonly OverlayLabel[], markers: readonly GoalMarker[], targets: ReadonlySet<string>): SymbolAnchor[] {
  const out: SymbolAnchor[] = [];
  for (const k of breaks) out.push({ kind: "break", id: k.faultId, x: k.x, y: k.y, onScreen: true });
  for (const o of icons) {
    const n = nodes.get(o.id);
    let kind: SymbolKind | null = null;
    switch (o.type) {
      case "feed":
        kind = "feed";
        break;
      case "battery":
        kind = "battery";
        break;
      case "breaker":
        kind = n?.type === "breaker" && n.timer ? "timer" : "breaker";
        break;
      case "switch":
        kind = n?.type === "switch" && n.relay ? "relay" : n?.type === "switch" && n.spring ? "spring" : "switch";
        break;
      case "fusebox":
        kind = o.look.faulted ? "blown-fuse" : "fusebox";
        break;
      case "junction":
        kind = o.look.faulted ? "dead-junction" : "junction";
        break;
      case "lamp":
        kind = o.look.faulted ? "dead-lamp" : targets.has(o.id) ? null : "building";
        break;
    }
    if (kind) out.push({ kind, id: o.id, x: o.x, y: o.y, onScreen: true });
  }
  for (const l of labels) if (l.kind && l.id !== undefined) out.push({ kind: l.kind, id: l.id, x: l.x, y: l.y, onScreen: true });
  for (const m of markers) out.push({ kind: "goal", id: m.id, x: m.x, y: m.y, onScreen: m.onScreen });
  return out;
}

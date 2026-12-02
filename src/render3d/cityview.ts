/**
 * Ticket 081 E2: a city puzzle played on the city. `loadCityView` runs the pipeline once per city and converts the puzzle on it; `createCityPlayRenderer3d` draws that plan with K3's circuit, the job live (pulses
 * moving away from the feed, sparks at a cut, lit and dark lamps, brownout flicker, the Relight), and E1's icons and break icons on a 2D canvas over it. It is the `MapRenderer3d` the page already holds, so `src/play/` plays it
 * unchanged. Dev only, like the pipeline renderer (Synty licence, 16 Nov 2026). Everything outside the job is the dead circuit K3 draws: nothing in it ever glows.
 *
 * Pure parts (testable without a canvas): `loadCityView`, `renderRoute`, `jobWires`, `wireLit`, `pointOnWire`, `cityHit`, `overlayRequested`, `relightFrame`, `createOverlayLayer`.
 */

import {
  AdditiveBlending, BatchedMesh, BoxGeometry, BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Frustum, GreaterDepth, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, Quaternion, Scene, Sphere, Vector3, type Material, type Object3D, type WebGLRenderer,
} from "three";
import { type CalibrationKey, type CityCircuitLayer, type CityPlan, type CityPlanRun, type CityPuzzle, type CityStreetsLayer, type CityPuzzleCity, type CityPuzzleConverted, type CityPuzzleView } from "../core";
import { CityPuzzleError, convertCityPuzzle } from "../city/circuit";
import { SAG_RATIO } from "../city/circuit/constants";
import { BUILT_STAGES, runCity } from "../city/pipeline";
import { streetsStageWith } from "../city/streets/stage";
import type { CityStageDef } from "../city/pipeline/types";
import type { GridState } from "../grid";
import type { MapOverlay, MapRenderTest, MapSymbols } from "./maprender";
import { RENDER_TEST_OFF, SOURCE_COLOURS, type GridNode, type RenderStats, type RenderTest, type SourceColour } from "../core";
import { feedSlots, linePosition, sourceColour, wireSource } from "./sourcecolour";
import type { SymbolAnchor } from "../core/onboarding";
import type { Insets, Rect } from "./maprender";
import { drawBreakIcon, drawGoalStar, drawNodeGlyph, drawOverlayLabel, drawTimerRing, FONT, WARM, TARGET } from "./glyphs";
import { circuitDraws, circuitGroup, COMPONENT_H_M, type CircuitDraws, type CircuitDrawn, type CircuitJob } from "./circuitdraw";
import type { Vec3 } from "./kitunits";
import { GROUND } from "./kitunits";
import { lightModeFor, type LightModeId } from "./lighting";
import { addSurface, applyLightMode, newLightOwners, releaseSky, setMoonBrightness as setMoonBrightnessRig, setRendererMode } from "./lightrig";
import type { MoonPercent } from "../core/moon";
import { ARCS_AT_ONCE, arcFlashes, arcSpots, blowBolts, blowBurstDue, createFxLayer, fxSwitch, gatherTargets, newFxBolts, relightBursts, repairedFaults, sharedFx, sparkingCuts, type FxCut, type FxEmitter, type FxLamp, type FxPiece, type FxPort, type FxRoute } from "./fx";
import { lampFlicker } from "./look";
import { ANIMATION_HZ, copyDrawKey, createDrawKey, drawDue, sameDrawKey } from "./drawdue";
import { QUALITY_SETTINGS, createTimingRing, freezeStatic, medianOf, pageQuality, pushTiming, reachVisible, type ReachChunk } from "./quality";
import { DIM_SHARE, STREET_LIGHTS_MAX, buildingHeights, buildingGlow, dimBuildings, dimPieces, glowCardMesh, glowCards, roofOffsets, setDimWindows, lampBuildings, lightPlaces, litGlass, sceneryLamps, setBuildingGlow, setStreetLights, streetLights, targetBuildings, type BuildingGlow, type BuildingLamp, type GlowCards, type LitGlass, type StreetLights } from "./windows";
import { WORLD_PER_METRE } from "./models";
import { meshParts, sharedTileModels, type ModelSet } from "./models3d";
import { GOAL_PILL_H_PX, FOCUS_RING_R, FOCUS_RING_WIDTH_PX, GOAL_STAR_R_PX, IDLE_RING_ALPHA_MAX, IDLE_RING_ALPHA_MIN, IDLE_RING_R, IDLE_RING_WIDTH_PX, OVERLAY_HIT_PX, OVERLAY_POST_Y_M, TIMER_RING_R, poleTopM, goalArrowHit, goalMarkers, goalSpots, overlayLabels, overlayHit, overlayIcons, overlaySceneryIcons, sceneryDrops, sceneryLabels, overlayBreakHit, overlayBreaks, overlaySymbols, placePoint, type GoalMarker, type OverlayBreak, type OverlayIcon, type OverlayLabel, type OverlaySceneryIcon, type Project } from "./overlay";
import type { LoadPreview } from "../core/preview";
import { CUE_THICK, createCueLayer } from "./controlcue";
import { cueIds, createFlipTracker } from "./timerring";
import { createPicker, type Picker } from "./pick";
import { BUILDING_CHUNK_M, PlanStopError, plan3dGroups, planInput, planKeys, planFailureText } from "./plan3d";
import { createRelightClock, lampIgnition, lineFraction, type LampIgnition } from "./relight3d";
import type { MapRenderer3d } from "./renderer";
import { SIDEWALK_WALK_M, TILE_M } from "./tilecity";
import { createCityRig, PUZZLE_ROOM_M, type CityRig } from "./tilecity3d";
import { mergeBoundsOf } from "./merge";
import { STOP_SIGN_COLOURWAY } from "./colourway";

const S = WORLD_PER_METRE;

// ---- loadCityView ----

const plans = new Map<string, CityPlan>();

const cityKey = (c: CityPuzzleCity): string => `${c.blocksX}x${c.blocksZ}:${c.seed}:${c.oneWay ? "one-way" : "two-way"}`;

/** The pipeline for a city: every built stage, with stage 1 the all-two-way variant when `oneWay` is false. */
function runPlan(c: CityPuzzleCity): CityPlanRun {
  const stages = BUILT_STAGES.map((s) => (s.name === "streets" && !c.oneWay ? (streetsStageWith(0) as unknown as CityStageDef) : s));
  return runCity({ blocksX: c.blocksX, blocksZ: c.blocksZ, seed: c.seed }, undefined, stages);
}

/**
 * A city puzzle opened for play: the plan it names (the pipeline runs once per city per page; two puzzles on one city share one plan object) and the puzzle converted on it. Throws `CityPuzzleError` (every
 * problem, with its rule) when the puzzle does not hold on its city, and an `Error` naming the stage when the pipeline itself fails. `build` is for a test that has the plan already.
 */
export function loadCityView(city: CityPuzzle, build: (c: CityPuzzleCity) => CityPlanRun = runPlan): CityPuzzleView {
  const key = cityKey(city.city);
  let plan = plans.get(key);
  if (!plan) {
    const run = build(city.city);
    if (!run.ok) throw new Error(planFailureText(run.failure));
    plan = run.plan;
    plans.set(key, plan);
  }
  return { plan, converted: convertCityPuzzle(city, plan), district: city.district };
}

/** The opening frame, in world units: x and z (as minY and maxY) bounds. */
export interface JobFrame {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * The opening camera's frame (081 E3): the job's places, both ends of every span of its runs and its drop or lead, each district block out to the far side of the street on its four sides, and the
 * feed's origin, with `FRAME_MARGIN_M` round it all. Nothing else in the circuit counts. With none of those it is the whole city. Pure.
 */
export function jobFrame(view: CityPuzzleView, layer: CityCircuitLayer, streets: CityStreetsLayer): JobFrame {
  const { converted } = view;
  const frame: JobFrame = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  const grow = (xm: number, zm: number): void => {
    frame.minX = Math.min(frame.minX, xm - FRAME_MARGIN_M);
    frame.maxX = Math.max(frame.maxX, xm + FRAME_MARGIN_M);
    frame.minY = Math.min(frame.minY, zm - FRAME_MARGIN_M);
    frame.maxY = Math.max(frame.maxY, zm + FRAME_MARGIN_M);
  };
  const xz = new Map<string, { x: number; z: number }>();
  for (const p of layer.poles) xz.set(p.id, { x: p.x_m, z: p.z_m });
  for (const r of layer.roofs ?? []) xz.set(r.id, { x: r.x_m, z: r.z_m });
  const growId = (id: string): void => {
    const p = xz.get(id);
    if (p) grow(p.x, p.z);
  };
  const spans = new Map<string, { a: string; b: string }>();
  for (const s of [...layer.spans, ...(layer.roofSpans ?? [])]) spans.set(s.id, s);
  const at = { x: 0, y: 0, z: 0 };
  for (const place of Object.values(converted.places)) if (placePoint(place, layer, at)) grow(at.x, at.z);
  for (const run of Object.values(converted.runs)) {
    for (const id of run.spans) {
      const s = spans.get(id);
      if (s) (growId(s.a), growId(s.b));
    }
    if (run.drop !== undefined) {
      const d = layer.drops.find((x) => x.building === run.drop);
      if (d) (growId(d.pole), grow(d.x_m, d.z_m));
    }
    if (run.lead !== undefined) {
      const p = layer.posts.find((x) => x.span === run.lead);
      if (p) grow(p.x_m, p.z_m);
    }
  }
  // The district's blocks, out to the far side of the street on each of their four sides.
  const streetById = new Map(streets.streets.map((s) => [s.id, s] as const));
  const inDistrict = new Set(view.district ?? []);
  for (const b of streets.blocks) {
    if (!inDistrict.has(b.id)) continue;
    let x0 = b.i0 * TILE_M;
    let x1 = b.i1 * TILE_M;
    let z0 = b.j0 * TILE_M;
    let z1 = b.j1 * TILE_M;
    for (const side of Object.values(b.sides)) {
      const st = streetById.get(side.street);
      if (!st) continue;
      const lo = st.across0 * TILE_M;
      const hi = (st.across0 + st.bands.length) * TILE_M;
      if (st.axis === "x") (z0 = Math.min(z0, lo), z1 = Math.max(z1, hi));
      else (x0 = Math.min(x0, lo), x1 = Math.max(x1, hi));
    }
    grow(x0, z0);
    grow(x1, z1);
  }
  if (Number.isFinite(frame.minX)) {
    grow(converted.origin_m.x_m, converted.origin_m.z_m);
    return { minX: frame.minX * S, minY: frame.minY * S, maxX: frame.maxX * S, maxY: frame.maxY * S };
  }
  return { minX: 0, minY: 0, maxX: streets.w * TILE_M * S, maxY: streets.h * TILE_M * S };
}

/** The margin round each of the puzzle's points on x and z, in metres, so a pole's crossarm or a drop's fitting is not cut at the screen's edge (081 J). */
export const PUZZLE_MARGIN_M = 3;

/** A point in world units. */
export interface PuzzlePoint {
  x: number;
  y: number;
  z: number;
}

/**
 * The opening camera's points (081 J): the puzzle's own pieces and nothing else. Each node's place at the ground and at its own height, both ends of every span of its runs at the ground and at
 * the pole's top or the roof's deck, each run's drop (its pole and its wall point) and lead (its post), each grown by `PUZZLE_MARGIN_M` on x and z. With no place it gives none
 * (the rig then falls back to `jobFrame`). World units. Pure.
 */
export function puzzleFrame(view: CityPuzzleView, layer: CityCircuitLayer): PuzzlePoint[] {
  const { converted } = view;
  const out: PuzzlePoint[] = [];
  const m = PUZZLE_MARGIN_M;
  const add = (x: number, y: number, z: number): void => {
    for (const h of y > 0 ? [0, y] : [0]) for (const dx of [-m, m]) for (const dz of [-m, m]) out.push({ x: (x + dx) * S, y: h * S, z: (z + dz) * S });
  };
  const top = new Map<string, { x: number; y: number; z: number }>();
  for (const p of layer.poles) top.set(p.id, { x: p.x_m, y: poleTopM(layer, p.id), z: p.z_m });
  for (const r of layer.roofs ?? []) top.set(r.id, { x: r.x_m, y: r.deck_y_m, z: r.z_m });
  const addId = (id: string): void => {
    const t = top.get(id);
    if (t) add(t.x, t.y, t.z);
  };
  const spans = new Map<string, { a: string; b: string }>();
  for (const s of [...layer.spans, ...(layer.roofSpans ?? [])]) spans.set(s.id, s);
  const at = { x: 0, y: 0, z: 0 };
  let any = false;
  for (const place of Object.values(converted.places)) {
    if (placePoint(place, layer, at)) (add(at.x, at.y, at.z), (any = true));
  }
  if (!any) return [];
  for (const run of Object.values(converted.runs)) {
    for (const id of run.spans) {
      const s = spans.get(id);
      if (s) (addId(s.a), addId(s.b));
    }
    if (run.drop !== undefined) {
      const d = layer.drops.find((x) => x.building === run.drop);
      if (d) (addId(d.pole), add(d.x_m, d.y_m, d.z_m));
    }
    if (run.lead !== undefined) {
      const p = layer.posts.find((x) => x.span === run.lead);
      if (p) add(p.x_m, OVERLAY_POST_Y_M, p.z_m);
    }
  }
  return out;
}

export { CityPuzzleError };

// ---- the route ----

export type RenderRoute = "play" | "assemble" | "plan" | "sheet" | "none";

/** What `createMapRenderer3d` draws: a city view given (dev, or the itch build, ticket 083 A) is the play view, ahead of every address route; without one the routes are as before and no route at all is `none`. Pure. */
export function renderRoute(r: { city: boolean; dev: boolean; itch: boolean; assemble: boolean; plan: boolean; sheet: boolean }): RenderRoute {
  if ((r.dev || r.itch) && r.city) return "play";
  if (r.assemble) return "assemble";
  if (r.plan) return "plan";
  if (r.sheet) return "sheet";
  return "none";
}

/** `overlay=0` in the address hides the overlay's icons and break icons; the 3D pick still plays. Pure. */
export function overlayRequested(search: string): boolean {
  return new URLSearchParams(search).get("overlay") !== "0";
}

/** How far out the player may zoom, as a multiple of the distance at which the district fills the window (Josh, 25 Nov 2026: "1.5x"). */
export const CITY_PLAY_ZOOM_OUT = 1.5;

/** The play camera's limits: `{ limit }` always, except `cam=free` in a dev build, which gives today's unlimited rig for measuring wider views. `cam=street` is the plan route's and is ignored here. Pure. */
export function playRigOptions(search: string, dev: boolean): { limit?: { zoomOut: number } } {
  if (dev && new URLSearchParams(search).get("cam") === "free") return {};
  return { limit: { zoomOut: CITY_PLAY_ZOOM_OUT } };
}

/** `cam=sky` in a dev build (081 SK): the play camera's place, pitched up to show the sky and the moon, for tuning `NIGHT_SKY` before the title screen exists. Pure. */
export function skyCamRequested(search: string, dev: boolean): boolean {
  return dev && new URLSearchParams(search).get("cam") === "sky";
}

/** How far `cam=sky` pitches the camera up from level (degrees): the 40 degree view then spans 0 to 40 above the horizon, with the moon (18) in the middle. */
export const SKY_CAM_PITCH_DEG = 20;

// ---- the job's wires ----

const SAMPLES = 8;
/** A pulse moves this fast (m/s) and a new one follows every `PULSE_SPACING_M`. */
export const PULSE_SPEED_M = 7;
export const PULSE_SPACING_M = 3;
/** How strong the live runs show through what hides them (081 W4; the architect's start, Josh tunes it by eye). */
export const XRAY_OPACITY = 0.25;
/** 081 V1: every job wire (live or dead) wears the dim cyan (the live glow's hue, darker; Josh, 25 Nov 2026) at this strength, steady: no glow, no pulses. Josh tunes both by eye. */
export const JOB_WIRE_TINT = 0x2a7f99;
export const JOB_WIRE_DIM = 0.4;
/** The tint draws before the live layer (render order 0), so the glow and pulses add over it unchanged. */
export const JOB_WIRE_TINT_ORDER = -1;
/** The tint layer: an instanced mesh of `count` boxes, drawn before the live layer. */
export function tintLayer(geometry: BufferGeometry, count: number): InstancedMesh {
  const mesh = new InstancedMesh(geometry, new MeshBasicMaterial({ color: JOB_WIRE_TINT, transparent: true, opacity: JOB_WIRE_DIM, depthWrite: false, toneMapped: false }), Math.max(count, 1));
  mesh.renderOrder = JOB_WIRE_TINT_ORDER;
  return mesh;
}

/**
 * The faded second pass of an instanced live mesh (081 W4): the same geometry and the same instance attributes (so the first pass's per-frame writes are the only writes), a material that draws only where something is in front
 * (`GreaterDepth`, no depth write) at `XRAY_OPACITY`. The caller adds it to the scene and disposes the returned material. `base` must already hold its `instanceColor` if it uses one.
 */
export function xrayOf(base: InstancedMesh): { mesh: InstancedMesh; material: MeshBasicMaterial } {
  const src = base.material as MeshBasicMaterial;
  const material = new MeshBasicMaterial({ color: src.color, blending: src.blending, transparent: true, opacity: XRAY_OPACITY, depthWrite: false, depthFunc: GreaterDepth, toneMapped: false });
  const mesh = new InstancedMesh(base.geometry, material, base.count);
  mesh.instanceMatrix = base.instanceMatrix;
  mesh.instanceColor = base.instanceColor;
  mesh.raycast = () => {};
  mesh.frustumCulled = false;
  return { mesh, material };
}

/** One wire of a line's run (a span, a roof span or a drop) as the 3D view animates it. World units in `pts`, metres in `len_m` and `cum_m`. */
export interface JobWire {
  readonly id: string;
  readonly line: string;
  readonly lineIndex: number;
  /** The wire's from to end runs against the line's from to to. */
  readonly flip: boolean;
  /** Where the wire sits along its line, 0..1, in the line's own from to to order. */
  readonly a0: number;
  readonly a1: number;
  readonly len_m: number;
  /** SAMPLES + 1 points of the sagged wire, x y z flat, from the wire's from end to its to end. */
  readonly pts: readonly number[];
  readonly cum_m: readonly number[];
  /** The fault that cuts this span, or null. */
  readonly cutFault: string | null;
}

interface Ends {
  readonly a: string;
  readonly b: string;
}

/** A wire's SAMPLES + 1 sagged points (x y z flat, world units) and the running length in metres at each. Pure. */
function sagged(w: { readonly from: { x: number; y: number; z: number }; readonly to: { x: number; y: number; z: number } }): { pts: number[]; cum: number[] } {
  const len3 = Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y, w.to.z - w.from.z);
  const pts: number[] = [];
  const cum: number[] = [];
  let px = w.from.x;
  let py = w.from.y;
  let pz = w.from.z;
  let c = 0;
  for (let j = 0; j <= SAMPLES; j++) {
    const t = j / SAMPLES;
    const x = w.from.x + (w.to.x - w.from.x) * t;
    const y = w.from.y + (w.to.y - w.from.y) * t - SAG_RATIO * len3 * 4 * t * (1 - t);
    const z = w.from.z + (w.to.z - w.from.z) * t;
    if (j > 0) c += Math.hypot(x - px, y - py, z - pz) / S;
    pts.push(x, y, z);
    cum.push(c);
    px = x;
    py = y;
    pz = z;
  }
  return { pts, cum };
}

/**
 * The live drop of each scenery building (081 S4): its wire, pole to building, lit by the hidden line that feeds the building's hidden lamp. So it is dark while that lamp is dark, lights from the pole end as the Relight's current
 * arrives, then glows and pulses like a job span. `line` is the hidden line's id (never a file line, and never picked). Only a building in `converted.scenery` has one. Pure.
 */
export function sceneryDropWires(layer: CityCircuitLayer, draws: CircuitDraws, converted: CityPuzzleConverted): JobWire[] {
  const scenery = converted.scenery;
  if (!scenery) return [];
  const wireOf = new Map(draws.wires.map((w) => [w.id, w] as const));
  const lineTo = new Map(converted.puzzle.lines.map((l, i) => [l.to, { id: l.id, i }] as const));
  const out: JobWire[] = [];
  for (const d of layer.drops) {
    const lamp = scenery[d.building];
    const w = lamp === undefined ? undefined : wireOf.get(d.id);
    const hl = lamp === undefined ? undefined : lineTo.get(lamp);
    if (!w || !hl) continue;
    const { pts, cum } = sagged(w);
    out.push({ id: d.id, line: hl.id, lineIndex: hl.i, flip: false, a0: 0, a1: 1, len_m: cum[SAMPLES]!, pts, cum_m: cum, cutFault: null });
  }
  return out;
}

/**
 * The wires of every line's run, ordered and turned for travel: each span's `flip` follows from walking the run from the node the line starts at, and `a0` to `a1` is its share of the run's length (the drop last).
 * Wires the circuit did not draw (a zero-length span, a roof span no job uses) are left out. Pure.
 */
export function jobWires(layer: CityCircuitLayer, draws: CircuitDraws, converted: CityPuzzleConverted): JobWire[] {
  const wireOf = new Map(draws.wires.map((w) => [w.id, w] as const));
  const ends = new Map<string, Ends>([...layer.spans, ...(layer.roofSpans ?? [])].map((s) => [s.id, s] as const));
  const xz = new Map<string, { x: number; z: number }>();
  for (const p of layer.poles) xz.set(p.id, { x: p.x_m, z: p.z_m });
  for (const r of layer.roofs ?? []) xz.set(r.id, { x: r.x_m, z: r.z_m });
  const cutOf = new Map(Object.entries(converted.cuts).map(([fault, span]) => [span, fault] as const));
  const out: JobWire[] = [];
  const w0 = { x: 0, y: 0, z: 0 };
  // The conversion (081 S1) turns each file line L into `L~a` (from to h1), `L` (h1 to h2: hidden nodes, no place) and `L~b`; the file's own from node is the `~a` segment's.
  const fileFrom = new Map(converted.puzzle.lines.map((l) => [l.id, l.from] as const));
  converted.puzzle.lines.forEach((line, lineIndex) => {
    const run = converted.runs[line.id];
    if (!run) return;
    const items: { id: string; flip: boolean }[] = [];
    const spans = run.spans.map((id) => ends.get(id)).filter((e): e is Ends => e !== undefined);
    if (spans.length === run.spans.length && spans.length > 0) {
      const first = spans[0]!;
      let start: string;
      const second = spans[1];
      const shared = second ? [first.a, first.b].filter((e) => e === second.a || e === second.b) : [];
      if (second && shared.length === 1) start = shared[0] === first.a ? first.b : first.a;
      else {
        const place = converted.places[fileFrom.get(`${line.id}~a`) ?? line.from];
        const here = place && placePoint(place, layer, w0) ? { x: w0.x, z: w0.z } : null;
        const da = here && xz.get(first.a) ? Math.hypot(xz.get(first.a)!.x - here.x, xz.get(first.a)!.z - here.z) : 0;
        const db = here && xz.get(first.b) ? Math.hypot(xz.get(first.b)!.x - here.x, xz.get(first.b)!.z - here.z) : 0;
        start = da <= db ? first.a : first.b;
      }
      let cur = start;
      run.spans.forEach((id, i) => {
        const e = spans[i]!;
        const flip = e.a !== cur;
        items.push({ id, flip });
        cur = flip ? e.a : e.b;
      });
    }
    if (run.drop !== undefined) {
      const d = layer.drops.find((x) => x.building === run.drop);
      if (d) items.push({ id: d.id, flip: false });
    }
    const placed = items.filter((it) => wireOf.has(it.id));
    const lens = placed.map((it) => {
      const w = wireOf.get(it.id)!;
      return Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y, w.to.z - w.from.z) / S;
    });
    const total = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    placed.forEach((it, k) => {
      const w = wireOf.get(it.id)!;
      const len3 = lens[k]! * S;
      const pts: number[] = [];
      const cum: number[] = [];
      let px = w.from.x;
      let py = w.from.y;
      let pz = w.from.z;
      let c = 0;
      for (let j = 0; j <= SAMPLES; j++) {
        const t = j / SAMPLES;
        const x = w.from.x + (w.to.x - w.from.x) * t;
        const y = w.from.y + (w.to.y - w.from.y) * t - SAG_RATIO * len3 * 4 * t * (1 - t);
        const z = w.from.z + (w.to.z - w.from.z) * t;
        if (j > 0) c += Math.hypot(x - px, y - py, z - pz) / S;
        pts.push(x, y, z);
        cum.push(c);
        px = x;
        py = y;
        pz = z;
      }
      out.push({ id: it.id, line: line.id, lineIndex, flip: it.flip, a0: total > 0 ? acc / total : 0, a1: total > 0 ? (acc + lens[k]!) / total : 1, len_m: cum[SAMPLES]!, pts, cum_m: cum, cutFault: cutOf.get(it.id) ?? null });
      acc += lens[k]!;
    });
  });
  return out;
}

export interface WireLit {
  /** Current travels along the wire's from to to. */
  forward: boolean;
  /** How much of the wire, from the end current enters, is lit: 0..1. */
  frac: number;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * One wire's lit share. `fraction` is how much of its line is lit (0 dead, 1 live; the Relight's `lineFraction` between), `reversed` that current enters the line at its to end, Writes into `out`. A cut is not handled here: `lineFlow` caps the line's fraction at the break.
 */
export function wireLit(w: JobWire, reversed: boolean, fraction: number, out: WireLit): WireLit {
  const t0 = reversed ? 1 - w.a1 : w.a0;
  const t1 = reversed ? 1 - w.a0 : w.a1;
  const f = t1 > t0 ? clamp01((fraction - t0) / (t1 - t0)) : fraction >= t1 && fraction > 0 ? 1 : 0;
  out.forward = w.flip === reversed;
  out.frac = f;
  return out;
}

export interface WirePoint {
  x: number;
  y: number;
  z: number;
  /** The sample segment the point is in. */
  seg: number;
}

/** The point `s` metres along the wire from its from end (clamped), and its segment. Writes into `out`. */
export function pointOnWire(w: JobWire, s: number, out: WirePoint): WirePoint {
  const c = w.cum_m;
  const at = s < 0 ? 0 : s > w.len_m ? w.len_m : s;
  let j = 0;
  while (j < SAMPLES - 1 && c[j + 1]! < at) j++;
  const span = c[j + 1]! - c[j]!;
  const t = span > 0 ? (at - c[j]!) / span : 0;
  out.x = w.pts[j * 3]! + (w.pts[j * 3 + 3]! - w.pts[j * 3]!) * t;
  out.y = w.pts[j * 3 + 1]! + (w.pts[j * 3 + 4]! - w.pts[j * 3 + 1]!) * t;
  out.z = w.pts[j * 3 + 2]! + (w.pts[j * 3 + 5]! - w.pts[j * 3 + 2]!) * t;
  out.seg = j;
  return out;
}

// ---- the Relight and the state, per frame ----

export interface LineFlow {
  /** How much of the line is lit: 1 live, 0 dead; the Relight's fraction while it runs. */
  fraction: number;
  /** Current enters the line at its to end. */
  reversed: boolean;
}

/** The indices of the two hidden segments S1's conversion cuts a file line into: `L~a` (at its from end) and `L~b` (at its to end). The drawn run spans all three. */
export interface LineAround {
  readonly a: number;
  readonly b: number;
}

/**
 * The segments around each file line that has them (081 S1's `L~a`, `L`, `L~b`), by the line's id. A line the conversion did not split is not in it. Pure; built once.
 */
export function linesAround(lines: readonly { id: string }[]): Map<string, LineAround> {
  const at = new Map(lines.map((l, i) => [l.id, i] as const));
  const out = new Map<string, LineAround>();
  for (const [id] of at) {
    const a = at.get(`${id}~a`);
    const b = at.get(`${id}~b`);
    if (a !== undefined && b !== undefined) out.set(id, { a, b });
  }
  return out;
}

/**
 * How much of a drawn run is lit during the Relight, the run being `L~a`, `L`, `L~b` end to end (S1's split keeps `L` as the middle third, but its wires draw the whole run). Lit from the end current enters
 * until the far end of the segment past: the run's start is the entering segment's start, its end the leaving segment's end. A segment the Relight never reaches is skipped, so the line's own time is the fallback.
 */
export function wholeFraction(plan: Parameters<typeof lineFraction>[0], lineIndex: number, around: LineAround, reversed: boolean, relT: number): number {
  const first = reversed ? around.b : around.a;
  const last = reversed ? around.a : around.b;
  const s = plan.lineStart[first]!;
  const e = plan.lineEnd[last]!;
  if (!Number.isFinite(s) || !Number.isFinite(e)) return lineFraction(plan, lineIndex, relT);
  return e > s ? clamp01((relT - s) / (e - s)) : relT >= e ? 1 : 0;
}

/**
 * One frame's flow on a line: from the state in play, from the Relight's own plan while one runs (`plan` and `relT`, from `relight3d.ts`'s clock). A line that is not powered stays 0 either way.
 */
export function lineFlow(state: GridState, line: { id: string; to: string }, lineIndex: number, lineWires: readonly JobWire[], plan: Parameters<typeof lineFraction>[0] | null, relT: number, out: LineFlow, around?: LineAround): LineFlow {
  out.reversed = state.flowFrom.get(line.id) === line.to;
  let f = 0;
  if (state.powered.has(line.id)) f = !plan ? 1 : around ? wholeFraction(plan, lineIndex, around, out.reversed, relT) : lineFraction(plan, lineIndex, relT);
  // The grid keeps a damaged line powered up to its break; current does not cross a cut that is still there. Cap at the cut span's middle, counted from the end current enters.
  for (const w of lineWires) {
    if (w.cutFault === null) continue;
    let standing = false;
    for (const x of state.faults) if (x.id === w.cutFault) standing = true;
    if (!standing) continue;
    const mid = (w.a0 + w.a1) / 2;
    f = Math.min(f, out.reversed ? 1 - mid : mid);
  }
  out.fraction = f;
  return out;
}

/** A lamp's state this frame: lit from the state in play, from the Relight's plan (ignition and flare age) while one runs. The one function the renderer and the Relight case share. Writes into `out`. */
export function lampState(plan: Parameters<typeof lineFraction>[0] | null, state: GridState, lampId: string, index: number, relT: number, out: LampIgnition): LampIgnition {
  if (plan) return lampIgnition(plan, state, lampId, index, relT, out);
  out.on = state.lit.has(lampId);
  out.flareAge = -1;
  return out;
}

/** The lamp ids the Relight lights, in the order they ignite, at each time of `times`: what a player sees go on. Pure; for the case that holds "the Relight can't be interrupted". */
export function relightFrame(puzzle: CityPuzzleConverted["puzzle"], states: readonly GridState[], times: readonly number[]): { lit: string[]; fractions: number[] }[] {
  const clock = createRelightClock(puzzle);
  const ign: LampIgnition = { on: false, flareAge: -1 };
  const fl: LineFlow = { fraction: 0, reversed: false };
  const frames: { lit: string[]; fractions: number[] }[] = [];
  times.forEach((t, k) => {
    const state = states[Math.min(k, states.length - 1)]!;
    const plan = clock.update(state, t);
    const lit: string[] = [];
    puzzle.nodes.forEach((n, i) => {
      if (n.type === "lamp" && lampState(plan, state, n.id, i, t, ign).on) lit.push(n.id);
    });
    frames.push({ lit, fractions: puzzle.lines.map((l, i) => lineFlow(state, l, i, [], plan, t, fl).fraction) });
  });
  return frames;
}

// ---- the hit order ----

export interface HitInputs {
  width: number;
  height: number;
  blockers: readonly Rect[];
  icons: readonly OverlayIcon[];
  breaks: readonly OverlayBreak[];
  /** The 3D pick (`pick.ts`): the job's models give node ids, its spans give line ids, scenery gives null. */
  pick: (x: number, y: number) => string | null;
}

/** The piece under a canvas point: the overlay first (an icon, then a break), then the 3D pick. A point off the canvas or under a panel is dead to both. */
export function cityHit(x: number, y: number, i: HitInputs): string | null {
  if (x < 0 || y < 0 || x > i.width || y > i.height) return null;
  for (const r of i.blockers) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return null;
  return overlayHit(i.icons, x, y) ?? overlayBreakHit(i.breaks, x, y) ?? i.pick(x, y);
}

// ---- the overlay canvas ----

export interface OverlayLayer {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D | null;
  /** Match the source canvas: the same CSS box, at the device pixel ratio capped at 2. */
  resize(): void;
  remove(): void;
}

/** A 2D canvas laid over `source`, the same CSS size, taking no pointer input (clicks reach the WebGL canvas). Null when the source is not in a page. */
export function createOverlayLayer(source: HTMLCanvasElement, doc: Pick<Document, "createElement">, dpr: number): OverlayLayer | null {
  const parent = source.parentElement;
  if (!parent) return null;
  const ratio = Math.min(Math.max(dpr, 1), 2);
  const canvas = doc.createElement("canvas");
  canvas.setAttribute("data-city-overlay", "");
  canvas.style.cssText = "position:absolute;pointer-events:none;";
  parent.insertBefore(canvas, source.nextSibling);
  const ctx = canvas.getContext("2d");
  const layer: OverlayLayer = {
    canvas,
    ctx,
    resize() {
      const w = Math.max(source.clientWidth, 1);
      const h = Math.max(source.clientHeight, 1);
      canvas.style.left = `${source.offsetLeft}px`;
      canvas.style.top = `${source.offsetTop}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
    },
    remove() {
      canvas.remove();
    },
  };
  layer.resize();
  return layer;
}

/** Draws the overlay: each break (a red X, with sparks only while live), then the icons (the hovered and highlighted one ringed, a throwable one breathing, the focused one ringed steadily), the numbers, then the goal markers (084 B). */
function paintOverlay(c: CanvasRenderingContext2D, ratio: number, w: number, h: number, icons: readonly OverlayIcon[], breaks: readonly OverlayBreak[], labels: readonly OverlayLabel[], time: number, hover: string | null, highlight: string | null, markers: readonly GoalMarker[] = [], focus: string | null = null, scenery: readonly OverlaySceneryIcon[] = []): void {
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, w, h);
  // 084 L: a scenery building's bulb, under every icon, break and marker.
  for (const b of scenery) drawNodeGlyph(c, b.spec, b.x, b.y, b.size);
  for (const k of breaks) {
    drawBreakIcon(c, k.x, k.y, k.sparking, time);
    if (k.faultId === focus || k.lineId === focus) drawFocusRing(c, k.x, k.y, 22);
  }
  for (const o of icons) {
    drawNodeGlyph(c, o.spec, o.x, o.y, o.size * (1 + 0.18 * (o.pulse ?? 0)));
    if (o.ring) drawTimerRing(c, o.x, o.y, o.size, o.ring, o.pulse ?? 0, TIMER_RING_R);
    if (o.id === focus) drawFocusRing(c, o.x, o.y, o.size * FOCUS_RING_R);
    else if (o.idle !== undefined) {
      // 084 B: the idle pulse, a soft ring that swells and fades; it reads by its motion and size, never by colour.
      c.globalAlpha = IDLE_RING_ALPHA_MIN + (IDLE_RING_ALPHA_MAX - IDLE_RING_ALPHA_MIN) * o.idle;
      c.strokeStyle = WARM;
      c.lineWidth = IDLE_RING_WIDTH_PX;
      c.beginPath();
      c.arc(o.x, o.y, o.size * IDLE_RING_R * (1 + 0.14 * o.idle), 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 1;
    }
    if (o.id === hover || o.id === highlight) {
      c.strokeStyle = o.id === highlight ? WARM : TARGET;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(o.x, o.y, o.size * 0.7, 0, Math.PI * 2);
      c.stroke();
    }
  }
  // The numbers (081 V3): a dark halo under each so they read on any ground; red is never the only cue, the sign and the "of" carry the sense.
  for (const l of labels) drawOverlayLabel(c, l.text, l.x, l.y, l.red, l.clock === true);
  for (const m of markers) {
    if (m.onScreen) drawGoalMarker(c, m, m.id === focus);
    else drawGoalArrow(c, m, m.id === focus, w, h);
  }
}

/** 084 B: a steady, bright ring round the icon, break or marker a callout or guide step points at. */
function drawFocusRing(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.strokeStyle = "#fff3c9";
  c.lineWidth = FOCUS_RING_WIDTH_PX;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

const PILL_BG = "rgba(10,12,18,0.82)";
const PILL_H = GOAL_PILL_H_PX;

/** A dark rounded pill centred on (cx, cy) holding `text`. */
function drawPill(c: CanvasRenderingContext2D, text: string, cx: number, cy: number, alpha: number): void {
  c.font = FONT;
  const w = c.measureText(text).width + 16;
  c.globalAlpha = alpha;
  c.fillStyle = PILL_BG;
  c.beginPath();
  c.roundRect(cx - w / 2, cy - PILL_H / 2, w, PILL_H, PILL_H / 2);
  c.fill();
  c.fillStyle = "#f2ead7";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, cx, cy + 0.5);
  c.textAlign = "left";
}

/** 084 B: a goal building's marker: the target star over its roof with the building's name in a pill above. A dark goal is an outlined star that swells and fades with `pulse`; a lit one is a filled star, steady. */
function drawGoalMarker(c: CanvasRenderingContext2D, m: GoalMarker, focused: boolean): void {
  const lit = m.pulse >= 1;
  const r = GOAL_STAR_R_PX * (0.85 + 0.3 * m.pulse);
  if (focused) drawFocusRing(c, m.x, m.y, r + 8);
  c.globalAlpha = 0.6 + 0.4 * m.pulse;
  drawGoalStar(c, m.x, m.y, r, lit);
  drawPill(c, m.name, m.x, m.y - r - PILL_H / 2 - 4, 0.6 + 0.4 * m.pulse);
  c.globalAlpha = 1;
}

/** 084 B: the edge arrow of an off-screen goal: a chevron pointing at the building, the name in a pill on its inward side, the pill kept inside the canvas. */
function drawGoalArrow(c: CanvasRenderingContext2D, m: GoalMarker, focused: boolean, w: number, h: number): void {
  const ca = Math.cos(m.angle);
  const sa = Math.sin(m.angle);
  const r = 9 * (0.9 + 0.2 * m.pulse);
  if (focused) drawFocusRing(c, m.x, m.y, r + 10);
  c.globalAlpha = 0.65 + 0.35 * m.pulse;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(m.x - ca * r - sa * r, m.y - sa * r + ca * r);
  c.lineTo(m.x + ca * r, m.y + sa * r);
  c.lineTo(m.x - ca * r + sa * r, m.y - sa * r - ca * r);
  c.strokeStyle = "rgba(10,12,18,0.9)";
  c.lineWidth = 7;
  c.stroke();
  c.strokeStyle = m.pulse >= 1 ? WARM : TARGET;
  c.lineWidth = 3.5;
  c.stroke();
  c.font = FONT;
  const pw = c.measureText(m.name).width + 16;
  const px = Math.min(Math.max(m.x - ca * (pw / 2 + 16), pw / 2 + 4), w - pw / 2 - 4);
  const py = Math.min(Math.max(m.y - sa * (PILL_H / 2 + 16), PILL_H / 2 + 4), h - PILL_H / 2 - 4);
  drawPill(c, m.name, px, py, 0.65 + 0.35 * m.pulse);
  c.globalAlpha = 1;
}

/** The camera's projection as E1 takes it: a world point in metres to canvas CSS px, false when it is behind the camera. */
export function cameraProject(camera: PerspectiveCamera, size: { width: number; height: number }): Project {
  const v = new Vector3();
  return (x, y, z, out) => {
    v.set(x * S, y * S, z * S).applyMatrix4(camera.matrixWorldInverse);
    const front = v.z < 0;
    v.applyMatrix4(camera.projectionMatrix);
    // 084 B: a point behind the camera still gets its (mirrored through the centre) screen position, for the goal arrows; every other caller skips on false.
    out.x = ((v.x + 1) / 2) * size.width;
    out.y = ((1 - v.y) / 2) * size.height;
    return front;
  };
}

// ---- the renderer ----

export interface CityPlayOptions {
  insets?: Insets | undefined;
  dpr: number;
  /** The page's query string (`light=day`, `overlay=0`). */
  search: string;
  /** Draw the overlay (default: `overlayRequested(search)`). */
  overlay?: boolean;
  /** The models to load once the view is up (default: the page's shared tile load). A test passes its own so nothing is fetched. */
  load?: () => Promise<ModelSet>;
}

const GROUND_MARGIN_M = 60;
const FRAME_MARGIN_M = 16;
// 088 A: slot 0 is today's glow and pulse; each source's colours as three.js colours, made once.
const SOURCE_THREE = new Map<SourceColour, { glow: Color; pulse: Color }>();
const threeOf = (c: SourceColour): { glow: Color; pulse: Color } => SOURCE_THREE.get(c) ?? (SOURCE_THREE.set(c, { glow: new Color(c.glow), pulse: new Color(c.pulse) }), SOURCE_THREE.get(c)!);
const WIRE_THICK_M = 0.16;

const Z_AXIS = new Vector3(0, 0, 1);
const UP_AXIS = new Vector3(0, 1, 0);

/**
 * The play view of a city puzzle: the plan with K3's circuit and the job, live, through the same `MapRenderer3d` the page already holds. A circuit with no plan layers it needs throws before anything is made.
 */
export function createCityPlayRenderer3d(gl: WebGLRenderer, canvas: HTMLCanvasElement, view: CityPuzzleView, opts: CityPlayOptions): MapRenderer3d & MapSymbols & MapRenderTest {
  const { plan, converted } = view;
  const puzzle = converted.puzzle;
  const layer = plan.layers.circuit;
  const streets = plan.layers.streets;
  if (!layer || !streets) throw new PlanStopError("the plan has no circuit layer to play on", []);
  const w0 = Math.max(canvas.clientWidth, 1);
  const h0 = Math.max(canvas.clientHeight, 1);
  const size = { width: w0, height: h0 };
  let insets: Insets = { ...(opts.insets ?? {}) };
  let disposed = false;
  let blockers: Rect[] = [];
  const job: CircuitJob = { converted };
  const draws = circuitDraws(layer, streets, job);
  const wires = jobWires(layer, draws, converted);
  // The live layer animates the job's wires and, after them, each scenery building's drop (081 S4); picking and the cuts read `wires` only.
  const liveWires = [...wires, ...sceneryDropWires(layer, draws, converted)];
  const around = linesAround(puzzle.lines);

  const scene = new Scene();
  const owners = newLightOwners();
  const lightId0: LightModeId = lightModeFor("puzzle", opts.search, import.meta.env.DEV);
  // dpr=N (dev only, F0): the pixel ratio the view renders at, in place of opts.dpr.
  const devDpr = import.meta.env.DEV ? /[?&]dpr=(\d+(?:\.\d+)?)(&|$)/.exec(opts.search ?? "") : null;
  const dpr = devDpr && Number(devDpr[1]) > 0 ? Number(devDpr[1]) : opts.dpr;
  // 084 F1: the view's own ratio is capped by the quality tier (dpr=N still overrides, for measuring); the overlay keeps `dpr`, so its labels stay sharp.
  const quality = pageQuality();
  const tierSet = QUALITY_SETTINGS[quality.tier];
  const viewDpr = devDpr && Number(devDpr[1]) > 0 ? dpr : Math.min(dpr, tierSet.maxPixelRatio);
  // 084 F2b: the low tier's reach (chunks beyond it are hidden) and the fog that hides the edge; the high tier's reach is Infinity, so it has neither.
  const reachW = tierSet.reachM * S;
  const reaching = Number.isFinite(reachW);
  const fogNow = { near: 0.6 * reachW, far: reachW };
  applyLightMode(scene, gl, lightId0, owners, reaching ? fogNow : undefined);

  // The frame: the district, its four streets and the job's places and wires (081 E3), not every pole in the city.
  const frame = jobFrame(view, layer, streets);

  const cityW = streets.w * TILE_M * S;
  const cityH = streets.h * TILE_M * S;
  const ground = new Mesh(new BoxGeometry(cityW + 2 * GROUND_MARGIN_M * S, 0.1, cityH + 2 * GROUND_MARGIN_M * S), new MeshStandardMaterial({ color: GROUND, roughness: 1 }));
  ground.position.set(cityW / 2, -SIDEWALK_WALK_M * S - 0.02 * S - 0.05, cityH / 2);
  ground.raycast = () => {};
  addSurface(owners, "ground", ground.material as Material);
  scene.add(ground);

  // ---- the city and its circuit ----
  let city: ReturnType<typeof plan3dGroups> | null = null;
  let circuit: CircuitDrawn | null = null;
  let lastRoots: ReadonlyMap<CalibrationKey, Object3D> = new Map();
  const cutIds = Object.keys(converted.cuts);
  const cutReadable: boolean[] = cutIds.map(() => false);
  const readableNow = (state: GridState): boolean => {
    let changed = false;
    cutIds.forEach((id, i) => {
      const r = state.readableFaults.has(id);
      if (r !== cutReadable[i]) {
        cutReadable[i] = r;
        changed = true;
      }
    });
    return changed;
  };
  let drawRev = 0;
  const standCircuit = (): void => {
    if (!city) return;
    if (circuit) {
      city.group.remove(circuit.group);
      circuit.dispose();
    }
    const readable = new Set(cutIds.filter((_, i) => cutReadable[i]));
    drawRev++;
    circuit = circuitGroup(circuitDraws(layer, streets, { converted, readable }), lastRoots as ReadonlyMap<string, Object3D>, BUILDING_CHUNK_M);
    city.group.add(circuit.group);
    // 084 F2b: city.group is no longer walked each frame, so this new subtree is placed once and frozen here.
    freezeStatic(circuit.group);
    collectReach();
  };
  // The chunks the reach may hide (084 F2b): the instancers F2a and 081 F1a split, never the city-wide roads, pavements, kerbs, fire-escape boxes, placeholders or code wires.
  const CITY_WIDE = new Set(["tile:code-road", "tile:code-pavement", "tile:kerb-strips", "dress:escape-code", "dress:steps-box", "circuit:placeholder", "circuit:wire-code"]);
  let reachChunks: ReachChunk[] = [];
  let reachDirty = true;
  const collectReach = (): void => {
    reachChunks = [];
    reachDirty = true;
    if (!city) return;
    const sphere = new Sphere();
    const take = (o: Object3D): void => {
      const im = o as InstancedMesh;
      if (im.isInstancedMesh !== true || CITY_WIDE.has(o.name)) return;
      if (im.boundingSphere === null) im.computeBoundingSphere();
      sphere.copy(im.boundingSphere!).applyMatrix4(o.matrixWorld);
      reachChunks.push({ object: o, x: sphere.center.x, z: sphere.center.z, r: sphere.radius });
    };
    const groups: Object3D[] = [city.tiles.group, city.dress.group, city.furniture.group, ...[city.tech, city.holdout, city.ruin].flatMap((e) => (e ? [e.group] : []))];
    if (city.circuit) groups.push(city.circuit.group);
    if (circuit) groups.push(circuit.group);
    for (const g of groups) for (const c of g.children) take(c);
    for (const im of city.buildings.instancers) take(im);
    // 090 G1a: a batch is not a chunk (hiding it would hide every chunk it holds); its reach entries are, one per (batch, chunk), and hide only their own instances.
    for (const e of city.buildings.reach) reachChunks.push(e);
  };
  // The lit buildings (081 L1, F1b): each job lamp's building lights through its instances' window level (set each frame), and its shop glass is one more instanced layer.
  const lampsOf = lampBuildings(puzzle.nodes, converted.places, layer.roofs ?? [], plan.layers.buildings?.buildings ?? []);
  // The scenery buildings on the job's live poles join their hidden lamps in (081 S4), after the job lamps' buildings, so L1's windows, the shop glass, L2's lights and L3's exclusion all take them.
  for (const [id, list] of sceneryLamps(converted, plan.layers.buildings?.buildings ?? [])) {
    const have = lampsOf.get(id);
    if (!have) lampsOf.set(id, list);
    else for (const l of list) if (!have.some((x) => x.id === l.id)) have.push(l);
  }
  // 081 W3: the buildings a target lamp lights read gold (W-Q2).
  const targetOf = targetBuildings(lampsOf, puzzle.target ?? []);
  let litBuildings: { id: string; lamps: readonly BuildingLamp[] }[] = [];
  let litShop: LitGlass | null = null;
  // 081 W2: the glow cards, one instanced mesh for the job, in front of every storey's glass on the lit buildings' street faces.
  let litCards: GlowCards | null = null;
  let roofSkip: ReadonlyMap<string, ReadonlySet<number>> = new Map();
  // The street lights (081 L2): one real light per lit building with a street face, made at build at intensity 0 and never added, removed or hidden in play (the count is fixed, so no program recompiles).
  // `lights=N` (dev only) fills the pool to N lights, the spares on the first building.
  const lightsWanted = import.meta.env.DEV ? Number(/[?&]lights=(\d+)(&|$)/.exec(opts.search ?? "")?.[1] ?? NaN) : NaN;
  const lightGlows = new Map<string, BuildingGlow>();
  let pool: StreetLights | null = null;
  let modelsLoaded = false;
  const freeWindows = (): void => {
    litBuildings = [];
    if (pool) {
      for (const l of pool.lights) l.removeFromParent();
      pool = null;
    }
    lightGlows.clear();
    if (litCards) {
      if (litCards.mesh) city?.group.remove(litCards.mesh);
      litCards.dispose();
      litCards = null;
    }
    if (litShop) {
      if (litShop.mesh) city?.group.remove(litShop.mesh);
      litShop.dispose();
      litShop = null;
    }
  };
  const standWindows = (next: NonNullable<typeof city>, roots: ReadonlyMap<CalibrationKey, Object3D>): void => {
    for (const [id, lamps] of lampsOf) litBuildings.push({ id, lamps });
    litShop = litGlass(next.dressDraws, new Set(lampsOf.keys()), roots);
    if (litShop.mesh) next.group.add(litShop.mesh);
    roofSkip = roofOffsets(dimBuildings(next.buildings.draws, (k) => (roots.get(k) ? meshParts(roots.get(k)!).length : 0)));
    litCards = glowCardMesh(glowCards(plan, lampsOf.keys()), S);
    if (litCards.mesh) next.group.add(litCards.mesh);
    // 081 L3: a few dim windows in the dead city, set once at build, never on a job lamp's building.
    setDimWindows(next.buildings, dimPieces(dimBuildings(next.buildings.draws, (k) => (roots.get(k) ? meshParts(roots.get(k)!).length : 0)), DIM_SHARE, plan.options.seed, new Set(lampsOf.keys())));
    const max = Math.min(Number.isFinite(lightsWanted) ? lightsWanted : tierSet.streetLightsMax, STREET_LIGHTS_MAX);
    const places = lightPlaces(plan, lampsOf.keys(), max);
    if (places.length >= max && lightPlaces(plan, lampsOf.keys(), Infinity).length > places.length) console.warn(`street lights: more lit-able buildings than the cap of ${max}; the first ${max} get a light`);
    pool = streetLights(places, S, Number.isFinite(lightsWanted) ? Math.max(0, lightsWanted - places.length) : 0);
    for (const l of pool.lights) next.group.add(l);
    for (const id of lampsOf.keys()) lightGlows.set(id, { level: 0, flare: 0 });
  };
  // 090 G1a: the ground a chunk can come within reach of, from the opening's points (with the camera limits on); null merges nothing and builds every chunk.
  const mergePts = playRigOptions(opts.search ?? "", import.meta.env.DEV).limit ? puzzleFrame(view, layer) : [];
  const mergeBounds = mergePts.length > 0 ? mergeBoundsOf(mergePts, PUZZLE_ROOM_M * S, reachW, { minX: frame.minX * S, maxX: frame.maxX * S, minY: frame.minY * S, maxY: frame.maxY * S }) : null;
  const build = (set: ModelSet | null): void => {
    const input = set ? planInput(set) : null;
    try {
      const next = plan3dGroups(plan, input?.roots ?? new Map(), input?.entries ?? new Map(), input?.colourways, input?.stopAtlas, undefined, job, BUILDING_CHUNK_M, { tier: quality.tier, mergeBounds, multiDraw: (gl as { extensions?: { has?: (n: string) => boolean } }).extensions?.has?.("WEBGL_multi_draw") === true });
      freeWindows();
      if (city) {
        scene.remove(city.group);
        city.dispose();
      }
      circuit?.dispose();
      circuit = null;
      city = next;
      if (next.buildings.mergeStats && next.buildings.mergeStats.bytes > 100 * 1048576) console.warn("090 G1a: stop, the batched building geometry is over 100 MB (read __restMerge())");
      lastRoots = input?.roots ?? new Map();
      scene.add(city.group);
      standWindows(next, lastRoots);
      modelsLoaded = input !== null;
      drawRev++;
      for (const key of ["street", "pavement", "kerb", "grass"]) {
        const mats = [...(city.tiles.surfaces.get(key) ?? []), ...(city.interior.surfaces.get(key) ?? [])];
        if (mats.length > 0) owners.materials.set(key, mats);
        else owners.materials.delete(key);
      }
      applyLightMode(scene, null, (scene.userData["lightMode"] as LightModeId | undefined) ?? lightId0, owners, reaching ? fogNow : undefined);
      standCircuit();
      // 084 F2b: nothing under city.group moves after this build (instance matrices and window levels are buffers), so its matrices are placed once and no longer recomputed each frame.
      freezeStatic(city.group);
      collectReach();
    } catch (e) {
      if (!(e instanceof PlanStopError)) throw e;
      console.info(`City plan cannot be drawn: ${e.message}`, e.cells);
    }
  };
  build(null);

  // ---- the live layer: glow along the wires, pulses, sparks, lamps ----
  const live = new Group();
  live.name = "city-play:live";
  scene.add(live);
  const geoms: BufferGeometry[] = [];
  const mats: Material[] = [];
  const glowMat = new MeshBasicMaterial({ color: 0xffffff, blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
  const unitBox = new BoxGeometry(1, 1, 1);
  geoms.push(unitBox);
  mats.push(glowMat);
  const segTotal = liveWires.length * SAMPLES;
  const segQ: Quaternion[] = [];
  const segMid: Vector3[] = [];
  const segLen: number[] = [];
  const glowMesh = new InstancedMesh(unitBox, glowMat, Math.max(segTotal, 1));
  glowMesh.instanceMatrix.setUsage(DynamicDrawUsage);
  glowMesh.raycast = () => {};
  glowMesh.frustumCulled = false;
  const m4 = new Matrix4();
  const qScratch = new Quaternion();
  const vScratch = new Vector3();
  const sScratch = new Vector3();
  const colour = new Color();
  const dir = new Vector3();
  liveWires.forEach((w, wi) => {
    for (let j = 0; j < SAMPLES; j++) {
      const a = new Vector3(w.pts[j * 3]!, w.pts[j * 3 + 1]!, w.pts[j * 3 + 2]!);
      const b = new Vector3(w.pts[j * 3 + 3]!, w.pts[j * 3 + 4]!, w.pts[j * 3 + 5]!);
      dir.subVectors(b, a);
      const len = dir.length();
      const q = new Quaternion().setFromUnitVectors(Z_AXIS, len > 0 ? dir.normalize() : Z_AXIS);
      const mid = a.add(b).multiplyScalar(0.5);
      segQ.push(q);
      segMid.push(mid);
      segLen.push(len);
      glowMesh.setMatrixAt(wi * SAMPLES + j, m4.compose(mid, q, sScratch.set(WIRE_THICK_M * S, WIRE_THICK_M * S, len * 1.05)));
      glowMesh.setColorAt(wi * SAMPLES + j, colour.setRGB(0, 0, 0));
    }
  });
  live.add(glowMesh);
  const glowX = xrayOf(glowMesh);
  mats.push(glowX.material);
  live.add(glowX.mesh);

  // 081 V1: one static tint layer over the job's wires (not the scenery drops), made now and never written in play. Slightly thicker than the wire so it shows on the dark cable; the live glow draws over it.
  const tintMesh = tintLayer(unitBox, wires.length * SAMPLES);
  mats.push(tintMesh.material as Material);
  wires.forEach((_w, wi) => {
    for (let j = 0; j < SAMPLES; j++) {
      const k = wi * SAMPLES + j;
      tintMesh.setMatrixAt(k, m4.compose(segMid[k]!, segQ[k]!, sScratch.set(WIRE_THICK_M * 1.5 * S, WIRE_THICK_M * 1.5 * S, segLen[k]! * 1.05)));
    }
  });
  tintMesh.instanceMatrix.needsUpdate = true;
  tintMesh.raycast = () => {};
  tintMesh.frustumCulled = false;
  tintMesh.name = "city-play:wire-tint";
  live.add(tintMesh);

  // 081 NC2: the control cue, one instanced layer over the job's wires, made now; its colours are written only when the hover or the preview changes.
  const jobWiresOfLine = new Map<string, JobWire[]>();
  for (const w of wires) (jobWiresOfLine.get(w.line) ?? jobWiresOfLine.set(w.line, []).get(w.line)!).push(w);
  let cueFlow: ReadonlyMap<string, string> = new Map();
  const cueScratch: string[] = [];
  const flips = createFlipTracker();
  const cueLayer = createCueLayer(unitBox, wires, SAMPLES, jobWiresOfLine, (id) => cueFlow.get(id) === lineOf.get(id)?.line.to);
  mats.push(cueLayer.material);
  wires.forEach((_w, wi) => {
    for (let j = 0; j < SAMPLES; j++) {
      const k = wi * SAMPLES + j;
      cueLayer.mesh.setMatrixAt(k, m4.compose(segMid[k]!, segQ[k]!, sScratch.set(WIRE_THICK_M * CUE_THICK * S, WIRE_THICK_M * CUE_THICK * S, segLen[k]! * 1.05)));
    }
  });
  cueLayer.mesh.instanceMatrix.needsUpdate = true;
  cueLayer.mesh.name = "city-play:control-cue";
  live.add(cueLayer.mesh);
  const cueX = xrayOf(cueLayer.mesh);
  mats.push(cueX.material);
  live.add(cueX.mesh);

  const pulsesPer = liveWires.map((w) => Math.max(1, Math.ceil(w.len_m / PULSE_SPACING_M)));
  const pulseTotal = pulsesPer.reduce((a, b) => a + b, 0);
  const pulseMat = new MeshBasicMaterial({ color: 0xffffff, blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
  mats.push(pulseMat);
  const pulseMesh = new InstancedMesh(unitBox, pulseMat, Math.max(pulseTotal, 1));
  pulseMesh.instanceMatrix.setUsage(DynamicDrawUsage);
  // 088 A: per-instance colour (the material is white); made now so the x-ray copy shares it.
  for (let i = 0; i < Math.max(pulseTotal, 1); i++) pulseMesh.setColorAt(i, threeOf(SOURCE_COLOURS[0]).pulse);
  const feedSlotOf = feedSlots(puzzle.nodes.filter((n) => n.type === "feed").map((n) => n.id));
  const multiFeed = feedSlotOf.size >= 2;
  const splitIds = new Map<string, { a: string; b: string }>();
  for (const [id, ar] of around) splitIds.set(id, { a: puzzle.lines[ar.a]!.id, b: puzzle.lines[ar.b]!.id });
  const sampleCol: (SourceColour | null)[] = new Array(SAMPLES).fill(null);
  pulseMesh.raycast = () => {};
  pulseMesh.frustumCulled = false;
  live.add(pulseMesh);
  const pulseX = xrayOf(pulseMesh);
  mats.push(pulseX.material);
  live.add(pulseX.mesh);

  // The spans a break cuts (the particle effects stand at the middle of each: 081 FX2).
  const cutWires = wires.map((w, wi) => ({ w, wi })).filter((c) => c.w.cutFault !== null);

  // A lamp is a building's windows, glow cards and light (081 W2); no lamp post or disc stands, and a `{ post }` lamp draws its overlay icon only.

  // ---- picking: invisible proxies for the job's models and spans ----
  const pickGroup = new Group();
  const hidden = new MeshBasicMaterial({ visible: false });
  const hiddenLine = new LineBasicMaterial({ visible: false });
  mats.push(hidden, hiddenLine);
  const nodePiece = new Map([...draws.pieces, ...draws.removed].map((p) => [p.id, p] as const));
  const lampPlaces = new Map<string, Vec3>();
  const nodeCentre = new Map<string, Vec3>();
  for (const n of puzzle.nodes) {
    const place = converted.places[n.id];
    const piece = n.type === "feed" && place && "pole" in place ? nodePiece.get(place.pole) : place && "roof" in place && n.type === "feed" ? nodePiece.get(place.roof) : nodePiece.get(n.id);
    if (!piece) continue;
    const component = piece.component;
    const h = Math.max(component ? COMPONENT_H_M[component] : 2, 1.8);
    const box = new BoxGeometry(2.0 * S, h * S, 2.0 * S);
    geoms.push(box);
    const m = new Mesh(box, hidden);
    m.position.set(piece.position.x, piece.position.y + (h / 2) * S, piece.position.z);
    m.userData["pickKind"] = "node";
    m.userData["pickId"] = n.id;
    pickGroup.add(m);
    if (n.type === "lamp") lampPlaces.set(n.id, { x: piece.position.x, y: piece.position.y + (h / 2) * S, z: piece.position.z });
    nodeCentre.set(n.id, { x: piece.position.x, y: piece.position.y + (h / 2) * S, z: piece.position.z });
  }
  const linePos = new Map<string, number[]>();
  for (const w of wires) {
    const arr = linePos.get(w.line) ?? [];
    for (let j = 0; j < SAMPLES; j++) arr.push(w.pts[j * 3]!, w.pts[j * 3 + 1]!, w.pts[j * 3 + 2]!, w.pts[j * 3 + 3]!, w.pts[j * 3 + 4]!, w.pts[j * 3 + 5]!);
    linePos.set(w.line, arr);
  }
  for (const [id, arr] of linePos) {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(arr, 3));
    geoms.push(g);
    const ls = new LineSegments(g, hiddenLine);
    ls.userData["pickKind"] = "wire";
    ls.userData["pickId"] = id;
    pickGroup.add(ls);
  }

  const rigOpts = playRigOptions(opts.search ?? "", import.meta.env.DEV);
  const skyCam = skyCamRequested(opts.search ?? "", import.meta.env.DEV);
  if (!rigOpts.limit) console.info("cam=free: the camera limits are off (dev only)");
  // The opening fits the puzzle's own points (081 J); with no place, or cam=free, it is the district's frame as before.
  const openPts = puzzleFrame(view, layer);
  const rig: CityRig = createCityRig(frame, w0, h0, insets, rigOpts.limit && openPts.length > 0 ? { ...rigOpts, open: openPts } : rigOpts);
  const camera = rig.camera;
  scene.add(pickGroup);
  const picker: Picker = createPicker(pickGroup, camera, size);

  // 084 F2b: where the camera looks on the ground, the chunks within reach of it (or of the puzzle's frame) drawn, and the fog's range moved to match. Run when the camera has moved or the city was rebuilt, never every frame.
  // 090 D1: the test's switches (live, never saved) and the frame's timings: whole draw, gl.render alone, the overlay alone, and the GPU's time where the browser offers it.
  let test: RenderTest = { ...RENDER_TEST_OFF };
  // 090 R (Fastest only): the last drawn frame's key, this frame's, and when it was drawn. `drawRev` is bumped by the setters when the scene changed under the view.
  const onDemand = quality.tier === "lowest";
  const keyDrawn = createDrawKey();
  const keyNow = createDrawKey();
  let keyHeld = false;
  let lastDrawnS = -Infinity;
  const drawRing = createTimingRing();
  const renderRing = createTimingRing();
  const overlayRing = createTimingRing();
  const gpuRing = createTimingRing();
  let lastCalls = 0;
  let lastTriangles = 0;
  let overlayBlank = false;
  const gl2 = (typeof gl.getContext === "function" ? gl.getContext() : null) as WebGL2RenderingContext | null;
  const timerExt = gl2 && typeof gl2.createQuery === "function" ? (gl2.getExtension("EXT_disjoint_timer_query_webgl2") as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null) : null;
  let gpuQuery: WebGLQuery | null = null;
  let gpuPending = false;
  const pollGpu = (): void => {
    if (!gl2 || !timerExt || !gpuQuery || !gpuPending) return;
    if (!gl2.getQueryParameter(gpuQuery, gl2.QUERY_RESULT_AVAILABLE)) return;
    gpuPending = false;
    if (gl2.getParameter(timerExt.GPU_DISJOINT_EXT)) {
      gpuRing.count = 0;
      return;
    }
    pushTiming(gpuRing, Number(gl2.getQueryParameter(gpuQuery, gl2.QUERY_RESULT)) / 1e6);
  };
  const reachKeep = { minX: frame.minX * S, maxX: frame.maxX * S, minY: frame.minY * S, maxY: frame.maxY * S };
  const reachAim = new Vector3();
  const reachAt = { x: 0, z: 0 };
  const reachCam = { x: NaN, y: NaN, z: NaN };
  const updateReach = (force: boolean): void => {
    const puzzleOnly = test.city === "puzzle";
    if (!reaching && !puzzleOnly && !reachDirty) return;
    const cp = camera.position;
    if (!force && !reachDirty && cp.x === reachCam.x && cp.y === reachCam.y && cp.z === reachCam.z) return;
    reachCam.x = cp.x;
    reachCam.y = cp.y;
    reachCam.z = cp.z;
    reachDirty = false;
    camera.getWorldDirection(reachAim);
    const t = reachAim.y < -1e-6 ? -cp.y / reachAim.y : 0;
    reachAt.x = cp.x + reachAim.x * t;
    reachAt.z = cp.z + reachAim.z * t;
    reachVisible(reachChunks, reachAt, puzzleOnly ? 0 : reachW, reachKeep);
    const fog = scene.fog as { near: number; far: number } | null;
    if (reaching && fog) {
      fog.near = t + fogNow.near;
      fog.far = t + fogNow.far;
    }
  };
  // The live layer's glow, pulses and cue stay readable at the puzzle's far edge: they are not fogged.
  for (const m of [glowMat, pulseMat, glowX.material, pulseX.material, tintMesh.material, cueLayer.material, cueX.material]) Object.assign(m, { fog: false });

  // ---- the overlay ----
  const wantOverlay = opts.overlay ?? overlayRequested(opts.search);
  const overlayLayer = wantOverlay && typeof document !== "undefined" ? createOverlayLayer(canvas, document, dpr) : null;
  const project = cameraProject(camera, size);
  let icons: readonly OverlayIcon[] = [];
  let breaks: readonly OverlayBreak[] = [];
  // 084 B: the goal markers and the symbols of the last frame drawn, the goals' roof points (once) and the free area (the canvas less the HUD's insets).
  let markers: readonly GoalMarker[] = [];
  let symbolList: readonly SymbolAnchor[] = [];
  let sceneryDropPoints: ReadonlyMap<string, { x: number; y: number; z: number }> | null = null;
  const nodeById = new Map<string, GridNode>(puzzle.nodes.map((n) => [n.id, n] as const));
  const targetSet = new Set<string>(puzzle.target ?? []);
  const free: Rect = { left: 0, top: 0, right: 0, bottom: 0 };
  let spots: ReadonlyMap<string, { x: number; y: number; z: number }> | null = null;
  let preview: LoadPreview | null = null;
  const ratings = new Map<string, number>();
  for (const n of puzzle.nodes) if (n.type === "fusebox" && n.rating !== undefined) ratings.set(n.id, n.rating);
  const loads = new Map<string, number>();
  for (const n of puzzle.nodes) if (n.type === "lamp") loads.set(n.id, n.load ?? 1);
  let drawnW = -1;
  let drawnH = -1;

  function resize(): void {
    const w = Math.max(canvas.clientWidth, 1);
    const h = Math.max(canvas.clientHeight, 1);
    size.width = w;
    size.height = h;
    gl.setPixelRatio(viewDpr);
    gl.setSize(w, h, false);
    drawRev++;
    rig.resize(w, h, insets);
    overlayLayer?.resize();
    drawnW = w;
    drawnH = h;
  }
  resize();

  const load = opts.load ?? ((): Promise<ModelSet> => sharedTileModels(planKeys(), [STOP_SIGN_COLOURWAY]));
  void load()
    .then((set) => {
      if (!disposed) build(set);
    })
    .catch((e: unknown) => {
      console.info(`3D models: not applied (${e instanceof Error ? e.message : String(e)}).`);
    });

  const clock = createRelightClock(puzzle);
  const flow: LineFlow = { fraction: 0, reversed: false };
  const lit: WireLit = { forward: true, frac: 0 };
  const wp: WirePoint = { x: 0, y: 0, z: 0, seg: 0 };
  const bg: BuildingGlow = { level: 0, flare: 0 };
  const wiresOfLine = new Map<string, JobWire[]>();
  for (const w of liveWires) (wiresOfLine.get(w.line) ?? wiresOfLine.set(w.line, []).get(w.line)!).push(w);
  const lineOf = new Map(puzzle.lines.map((l, i) => [l.id, { line: l, index: i }] as const));

  // ---- particle effects (081 FX2): live-break sparks and repair flashes, from the state alone ----
  const fxMode = fxSwitch(opts.search ?? "", import.meta.env.DEV);
  const fxCuts: FxCut[] = cutWires.map(({ w }) => ({ fault: w.cutFault!, line: w.line }));
  // Each cut's point (the cut span's middle sample, where the break icon sits) and each fault's place (a cut's point, or its node's pick place), in world units.
  const fxCutAt = new Float32Array(cutWires.length * 3);
  cutWires.forEach(({ w }, i) => {
    fxCutAt[i * 3] = w.pts[(SAMPLES / 2) * 3]!;
    fxCutAt[i * 3 + 1] = w.pts[(SAMPLES / 2) * 3 + 1]!;
    fxCutAt[i * 3 + 2] = w.pts[(SAMPLES / 2) * 3 + 2]!;
  });
  const faultAt = new Map<string, Vec3>();
  // The ground under each cut: the street height at its span's poles' feet (the lower of the two), else the ground plane.
  const poleFoot = new Map(draws.pieces.filter((p) => p.role === "pole" || p.role === "feed").map((p) => [p.id, p.position.y] as const));
  const fxEmitters: FxEmitter[] = cutWires.map(({ w }, i) => {
    const span = layer.spans.find((s) => s.id === w.id);
    const feet = span ? [poleFoot.get(span.a), poleFoot.get(span.b)].filter((y): y is number => y !== undefined) : [];
    return { id: i + 1, x: fxCutAt[i * 3]!, y: fxCutAt[i * 3 + 1]!, z: fxCutAt[i * 3 + 2]!, ground: feet.length > 0 ? Math.min(...feet) : ground.position.y + 0.05, span: { pts: w.pts, cum_m: w.cum_m, len_m: w.len_m } };
  });
  const fx = fxMode === "off" ? null : createFxLayer(fxEmitters);
  if (fxMode === "all") console.info("3D effects: fx=all: every cut sparks whatever its state (measure only).");
  for (const f of puzzle.faults) {
    const ci = fxCuts.findIndex((c) => c.fault === f.id);
    const at = ci >= 0 ? { x: fxCutAt[ci * 3]!, y: fxCutAt[ci * 3 + 1]!, z: fxCutAt[ci * 3 + 2]! } : nodeCentre.get(f.at);
    if (at) faultAt.set(f.id, at);
  }
  const faultPlaces = [...faultAt.values()];
  const fxAllNext = new Float64Array(faultPlaces.length);
  if (fx) {
    live.add(fx.group);
    void sharedFx()
      .then((loaded) => {
        if (disposed) return;
        fx.setTextures(loaded.textures);
        fx.setMeshes(loaded.meshes);
      })
      .catch((e: unknown) => {
        console.info(`3D effects: not applied (${e instanceof Error ? e.message : String(e)}).`);
      });
  }
  // ---- 081 FX4: a blown fuse (a bolt down the wires it served, then a burst at the box), FX3: brownout arcs at the poles and a burst at each target lamp as it lights ----
  interface Blow {
    readonly faultId: string;
    readonly synthetic: boolean;
    readonly routes: readonly FxRoute[];
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly ground: number;
    /** The page time of the first frame after the event (negative until then), and the blow clock of the frame before. */
    start: number;
    prevT: number;
    /** The building boxes within 25 m of the fuse, which its sparks ricochet off. */
    readonly near: Float32Array;
  }
  const blows: Blow[] = [];
  const bolts = newFxBolts(16);
  /** The wires from `nodeId` along `path` (line ids, in order), each from the end nearer the fuse. */
  const routeOf = (nodeId: string, path: readonly string[]): FxRoute | null => {
    let cur = nodeId;
    const pieces: FxPiece[] = [];
    let len = 0;
    for (const lid of path) {
      const e = lineOf.get(lid);
      if (!e) continue;
      const fwd = e.line.from === cur;
      cur = fwd ? e.line.to : e.line.from;
      const ws = [...(wiresOfLine.get(lid) ?? [])].sort((a, b) => (fwd ? a.a0 - b.a0 : b.a0 - a.a0));
      for (const w of ws) {
        pieces.push({ pts: w.pts, cum_m: w.cum_m, len_m: w.len_m, rev: fwd ? w.flip : !w.flip });
        len += w.len_m;
      }
    }
    return pieces.length > 0 ? { pieces, len_m: len } : null;
  };
  // The building walls the forks may reach for (flat minx maxx maxy minz maxz, world units), made at the first blow.
  let wallBoxes: Float32Array | null = null;
  const walls = (): Float32Array => {
    if (wallBoxes) return wallBoxes;
    const heights = buildingHeights(plan);
    const list: number[] = [];
    for (const b of plan.layers.buildings?.buildings ?? []) {
      const h = heights.get(b.id)?.height_m ?? 6;
      for (const c of b.cells) list.push(c.i * 5 * S, (c.i + 1) * 5 * S, h * S, c.j * 5 * S, (c.j + 1) * 5 * S);
    }
    return (wallBoxes = Float32Array.from(list));
  };
  const nearWalls = (x: number, z: number): Float32Array => {
    const all = walls();
    const reach = 25 * S;
    const out: number[] = [];
    for (let i = 0; i + 4 < all.length; i += 5) {
      if (all[i + 1]! < x - reach || all[i]! > x + reach || all[i + 4]! < z - reach || all[i + 3]! > z + reach) continue;
      out.push(all[i]!, all[i + 1]!, all[i + 2]!, all[i + 3]!, all[i + 4]!);
    }
    return Float32Array.from(out);
  };
  // The street (or roof deck) height under a fuse box: its pole's foot, its roof's deck, else the street surface at 0 (never the box's own height up the pole).
  const blowGround = (nodeId: string, own: number): number => {
    const place = converted.places[nodeId];
    if (place && "roof" in place) return own;
    if (place && "pole" in place) return poleFoot.get(place.pole) ?? 0;
    return 0;
  };
  const blowOf = (faultId: string, nodeId: string, paths: readonly (readonly string[])[], synthetic: boolean): Blow => {
    const routes: FxRoute[] = [];
    for (const path of paths) {
      const r = routeOf(nodeId, path);
      if (!r || routes.length >= bolts.length) continue;
      // Everything near the run, found once now: the other wires' points and the building walls.
      const own = new Set(r.pieces.map((q) => q.pts));
      const others = liveWires.filter((w) => !own.has(w.pts)).map((w) => w.pts);
      routes.push({ ...r, targets: gatherTargets(r, others, walls(), ground.position.y + 0.05, S) });
    }
    const at = nodeCentre.get(nodeId) ?? { x: 0, y: 0, z: 0 };
    const piece = nodePiece.get(nodeId);
    return { faultId, synthetic, routes, x: at.x, y: at.y, z: at.z, ground: blowGround(nodeId, piece ? piece.position.y : 0), start: -1, prevT: -1, near: nearWalls(at.x, at.z) };
  };
  // The pole ends of the job's live wires (a cut span's are left out): an insulator and the point 0.6 m along the wire.
  const arcPorts: FxPort[] = [];
  for (const w of wires) {
    if (w.cutFault !== null || w.len_m < 1.4) continue;
    const last = SAMPLES * 3;
    pointOnWire(w, 0.6, wp);
    arcPorts.push({ line: w.line, ax: w.pts[0]!, ay: w.pts[1]!, az: w.pts[2]!, bx: wp.x, by: wp.y, bz: wp.z });
    pointOnWire(w, w.len_m - 0.6, wp);
    arcPorts.push({ line: w.line, ax: w.pts[last]!, ay: w.pts[last + 1]!, az: w.pts[last + 2]!, bx: wp.x, by: wp.y, bz: wp.z });
  }
  const arcIdx: number[] = [];
  const arcFlashIdx: number[] = [];
  const arcLast = new Int32Array(arcPorts.length).fill(-1);
  const arcLastAll = new Int32Array(arcPorts.length).fill(-1);
  // The target lamps' bursts stand where the building's street light does (L2), else at the lamp.
  const burstLamps: FxLamp[] = [];
  for (const id of puzzle.target ?? []) {
    const index = puzzle.nodes.findIndex((n) => n.id === id);
    if (index < 0) continue;
    let at: Vec3 | undefined = lampPlaces.get(id);
    for (const [bid, list] of lampsOf) {
      if (!list.some((l) => l.id === id)) continue;
      const lp = lightPlaces(plan, [bid], 1)[0];
      if (lp) at = { x: lp.x * S, y: lp.y * S, z: lp.z * S };
      break;
    }
    if (at) burstLamps.push({ index, x: at.x, y: at.y, z: at.z });
  }
  const burstIdx: number[] = [];
  let fxRelPrev = -1;
  // fx=all: a blow on the job's first rated fuse box every 2 s.
  const allFuse = puzzle.nodes.find((n) => n.type === "fusebox" && n.rating !== undefined);
  const allFuseLine = allFuse ? puzzle.lines.find((l) => l.from === allFuse.id || l.to === allFuse.id) : undefined;
  let fxAllBlow = 0;
  let fxAllBloom = 0;
  const fxAllArcs = Math.min(arcPorts.length, 24);
  let fxLast = -1;
  const fxView = { x: 0, y: 0, z: 0, near: 0.1, tanHalf: 0.5, aspect: 1 };
  let fxPrev: GridState | null = null;
  let fxState: GridState | null = null;
  let fxPlan: ReturnType<typeof clock.update> = null;
  let fxRelT = 0;
  const sparkIdx: number[] = [];
  const repairedIds: string[] = [];
  const fxReached = (cut: FxCut): boolean => {
    if (fxPlan === null || fxState === null) return true;
    const e = lineOf.get(cut.line)!;
    return lineFlow(fxState, e.line, e.index, wiresOfLine.get(cut.line)!, fxPlan, fxRelT, flow, around.get(cut.line)).fraction > 0;
  };
  function drawFx(state: GridState, plan_: ReturnType<typeof clock.update>, relT: number, time: number): void {
    if (!fx) return;
    const dt = fxLast < 0 ? 0 : Math.min(Math.max(time - fxLast, 0), 0.1);
    fxLast = time;
    if (fxMode === "all") {
      for (let i = 0; i < fxCuts.length; i++) fx.breakAt(i, time);
      if (allFuse && allFuseLine && time >= fxAllBlow) {
        fxAllBlow = time + 2;
        blows.push(blowOf("", allFuse.id, [[allFuseLine.id]], true));
      }
      if (burstLamps.length > 0 && time >= fxAllBloom) {
        const l = burstLamps[Math.floor(time * 2) % burstLamps.length]!;
        fxAllBloom = time + 0.5;
        fx.bloomAt(l.x, l.y, l.z);
      }
      const spots = arcSpots(state, arcPorts, time, fxAllArcs, arcIdx, true);
      for (let k = 0; k < spots.length; k++) {
        const a = arcPorts[spots[k]!]!;
        fx.arcAt(a.ax, a.ay, a.az, a.bx, a.by, a.bz, 0.3 * S, 0.8, 1.0, 1.4);
      }
      const flashes = arcFlashes(spots, time, arcLastAll, arcFlashIdx);
      for (let k = 0; k < flashes.length; k++) {
        const a = arcPorts[flashes[k]!]!;
        fx.arcFlashAt((a.ax + a.bx) / 2, (a.ay + a.by) / 2, (a.az + a.bz) / 2);
      }
      for (let k = 0; k < faultPlaces.length; k++) {
        if (time < fxAllNext[k]!) continue;
        fx.repairAt(faultPlaces[k]!.x, faultPlaces[k]!.y, faultPlaces[k]!.z);
        fxAllNext[k] = time + 0.9 + (k % 4) * 0.1;
      }
    } else {
      fxState = state;
      fxPlan = plan_;
      fxRelT = relT;
      const cuts = sparkingCuts(state, fxCuts, fxReached, sparkIdx);
      for (let k = 0; k < cuts.length; k++) {
        const i = cuts[k]!;
        fx.breakAt(i, time);
      }
      const done = repairedFaults(fxPrev, state, repairedIds);
      for (let k = 0; k < done.length; k++) {
        const at = faultAt.get(done[k]!);
        if (at) fx.repairAt(at.x, at.y, at.z);
      }
      fxPrev = state;
      if (plan_ !== null) {
        const due = relightBursts(plan_, (i) => state.lit.has(puzzle.nodes[i]!.id), burstLamps, fxRelPrev, relT, burstIdx);
        for (let k = 0; k < due.length; k++) {
          const l = burstLamps[due[k]!]!;
          fx.bloomAt(l.x, l.y, l.z);
        }
        fxRelPrev = relT;
      } else fxRelPrev = -1;
      const spots = arcSpots(state, arcPorts, time, ARCS_AT_ONCE, arcIdx);
      for (let k = 0; k < spots.length; k++) {
        const a = arcPorts[spots[k]!]!;
        fx.arcAt(a.ax, a.ay, a.az, a.bx, a.by, a.bz, 0.3 * S, 0.8, 1.0, 1.4);
      }
      const flashes = arcFlashes(spots, time, arcLast, arcFlashIdx);
      for (let k = 0; k < flashes.length; k++) {
        const a = arcPorts[flashes[k]!]!;
        fx.arcFlashAt((a.ax + a.bx) / 2, (a.ay + a.by) / 2, (a.az + a.bz) / 2);
      }
    }
    // The blows: a bolt towards the fuse, the burst at its pop. A repair, an undo or a reset takes the fault away and stops it at once (never on the frame it was stamped).
    for (let i = blows.length - 1; i >= 0; i--) {
      const b = blows[i]!;
      if (b.start < 0) b.start = time;
      else if (!b.synthetic && !state.faults.some((f) => f.id === b.faultId)) {
        blows.splice(i, 1);
        continue;
      }
      const t = time - b.start;
      if (blowBurstDue(b.routes.length > 0, b.prevT, t)) fx.blowAt(b.x, b.y, b.z, b.ground, b.near);
      b.prevT = t;
      const k = blowBolts(b.routes, t, bolts);
      for (let j = 0; j < k; j++) fx.bolt(b.routes[bolts[j]!.route]!, bolts[j]!.head, bolts[j]!.tail, time);
      if (k === 0 && t > 0) blows.splice(i, 1);
    }
    fxView.x = camera.position.x;
    fxView.y = camera.position.y;
    fxView.z = camera.position.z;
    fxView.near = camera.near;
    fxView.tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    fxView.aspect = camera.aspect;
    fx.update(dt, camera.quaternion, fxView);
  }

  function drawLive(state: GridState, plan_: ReturnType<typeof clock.update>, relT: number, time: number): void {
    // Wires: the glow and the pulses.
    let pi = 0;
    const phase = (time * PULSE_SPEED_M) % PULSE_SPACING_M;
    liveWires.forEach((w, wi) => {
      const entry = lineOf.get(w.line)!;
      lineFlow(state, entry.line, entry.index, wiresOfLine.get(w.line)!, plan_, relT, flow, around.get(w.line));
      wireLit(w, flow.reversed, flow.fraction, lit);
      const wob = state.brownout ? 1 - lampFlicker(state, entry.index, time) * 0.85 : 1;
      const litFrom = lit.forward ? 0 : w.len_m * (1 - lit.frac);
      const litTo = lit.forward ? w.len_m * lit.frac : w.len_m;
      for (let j = 0; j < SAMPLES; j++) {
        const mid = (w.cum_m[j]! + w.cum_m[j + 1]!) / 2;
        const on = lit.frac > 0 && mid >= litFrom && mid <= litTo;
        const sc = on ? sourceColour(wireSource(state, feedSlotOf, w.line, linePosition(w.a0, w.a1, w.flip, mid / w.len_m), splitIds.get(w.line)), multiFeed) : null;
        sampleCol[j] = sc;
        glowMesh.setColorAt(wi * SAMPLES + j, sc ? colour.copy(threeOf(sc).glow).multiplyScalar(0.55 * wob) : colour.setRGB(0, 0, 0));
      }
      const n = pulsesPer[wi]!;
      for (let k = 0; k < n; k++) {
        const d = phase + k * PULSE_SPACING_M;
        const idx = pi++;
        const travelled = d <= w.len_m * lit.frac && lit.frac > 0;
        if (!travelled) {
          pulseMesh.setMatrixAt(idx, m4.makeScale(0, 0, 0));
          continue;
        }
        pointOnWire(w, lit.forward ? d : w.len_m - d, wp);
        const q = segQ[wi * SAMPLES + wp.seg]!;
        pulseMesh.setColorAt(idx, threeOf(sampleCol[wp.seg] ?? SOURCE_COLOURS[0]).pulse);
        pulseMesh.setMatrixAt(idx, m4.compose(vScratch.set(wp.x, wp.y, wp.z), qScratch.copy(q), sScratch.set(WIRE_THICK_M * 2.2 * S, WIRE_THICK_M * 2.2 * S, 0.9 * S)));
      }
    });
    glowMesh.instanceColor!.needsUpdate = true;
    pulseMesh.instanceMatrix.needsUpdate = true;
    pulseMesh.instanceColor!.needsUpdate = true;
    // Lit buildings: the windows and the shop glass.
    for (const b of litBuildings) {
      buildingGlow(plan_, state, b.lamps, relT, time, bg);
      bg.target = targetOf.has(b.id);
      if (city) setBuildingGlow(city.buildings, b.id, bg, roofSkip.get(b.id));
      litShop?.set(b.id, bg);
      litCards?.set(b.id, bg);
      const lg = lightGlows.get(b.id);
      if (lg) (lg.level = bg.level), (lg.flare = bg.flare), (lg.target = bg.target);
    }
    if (pool) setStreetLights(pool, lightGlows);
    litShop?.commit();
    litCards?.commit();
  }

  // perf=1 (dev only): a log after PERF_FRAMES frames of the loaded city (the grey-box city before the models load is not counted), "before power"; then again PERF_FRAMES frames after the Relight ends.
  const perf = import.meta.env.DEV && /[?&]perf=1(&|$)/.test(opts.search ?? "");
  const PERF_FRAMES = 300;
  const perfMs = new Float64Array(PERF_FRAMES);
  const perfGap = new Float64Array(PERF_FRAMES);
  let perfLastStart = 0;
  // F0: draw calls and triangles in view, per family, counted as three culls (a bounding sphere meets the frustum; an instancer counts all its instances; a mesh counts index or position / 3). Runs once per log.
  const perfFamilies = (all = false): string => {
    const roots = new Map<Object3D, string>();
    if (city) {
      roots.set(city.tiles.group, "street tiles");
      roots.set(city.interior.group, "interior");
      for (const m of city.buildings.instancers) roots.set(m, "building pieces");
      for (const b of city.buildings.batches) roots.set(b.mesh, "building pieces");
      roots.set(city.grey.mesh, "grey boxes");
      roots.set(city.dress.group, "dressing");
      roots.set(city.furniture.group, "furniture+traffic");
      for (const e of [city.tech, city.holdout, city.ruin]) if (e) roots.set(e.group, "era adds");
    }
    if (city?.circuit) roots.set(city.circuit.group, "circuit");
    if (circuit) roots.set(circuit.group, "circuit");
    if (litShop?.mesh) roots.set(litShop.mesh, "lit shop glass");
    if (litCards?.mesh) roots.set(litCards.mesh, "glow cards");
    roots.set(live, "live layer");
    const total = new Map<string, { calls: number; tris: number }>();
    const frustum = new Frustum();
    frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const sphere = new Sphere();
    const sphereAt = new Vector3();
    const walk = (o: Object3D, parent: string): void => {
      if (!o.visible) return;
      const fam = roots.get(o) ?? parent;
      const m = o as Mesh;
      if ((o as BatchedMesh).isBatchedMesh === true) {
        // 090 G1a: a batch counts one call (multi-draw) and the triangles of its visible instances, each tested on its own sphere unless per-object culling is off.
        const info = city?.buildings.batches.find((b) => b.mesh === o);
        if (info) {
          let tris = 0;
          const cull = !all && info.mesh.perObjectFrustumCulled;
          for (let id = 0; id < info.triangles.length; id++) {
            if (!info.mesh.getVisibleAt(id)) continue;
            if (cull && !frustum.intersectsSphere(sphere.set(sphereAt.set(info.spheres[id * 4]!, info.spheres[id * 4 + 1]!, info.spheres[id * 4 + 2]!), info.spheres[id * 4 + 3]!))) continue;
            tris += info.triangles[id]!;
          }
          if (tris > 0) {
            const e = total.get(fam) ?? { calls: 0, tris: 0 };
            e.calls += 1;
            e.tris += tris;
            total.set(fam, e);
          }
        }
        return;
      }
      if (m.isMesh === true || (o as LineSegments).isLineSegments === true) {
        const geo = m.geometry as BufferGeometry;
        const inst = (o as InstancedMesh).isInstancedMesh === true ? (o as InstancedMesh) : null;
        let seen = true;
        if (o.frustumCulled && !all) {
          if (inst) {
            if (inst.boundingSphere === null) inst.computeBoundingSphere();
            sphere.copy(inst.boundingSphere!).applyMatrix4(o.matrixWorld);
          } else {
            if (geo.boundingSphere === null) geo.computeBoundingSphere();
            sphere.copy(geo.boundingSphere!).applyMatrix4(o.matrixWorld);
          }
          seen = frustum.intersectsSphere(sphere);
        }
        if (seen) {
          const per = (geo.index ? geo.index.count : (geo.attributes["position"]?.count ?? 0)) / 3;
          const e = total.get(fam) ?? { calls: 0, tris: 0 };
          e.calls += Array.isArray(m.material) ? Math.max(geo.groups.length, 1) : 1;
          e.tris += per * (inst ? inst.count : 1);
          total.set(fam, e);
        }
      }
      for (const c of o.children) walk(c, fam);
    };
    walk(scene, "other");
    let calls = 0;
    let tris = 0;
    const parts: string[] = [];
    for (const [f, e] of total) {
      calls += e.calls;
      tris += e.tris;
      parts.push(`${f} ${e.calls}/${Math.round(e.tris)}`);
    }
    return `families (calls/triangles): ${parts.join(", ")}; sum ${calls}/${Math.round(tris)}`;
  };
  // 084 F2a (dev only): the same count with no frame drawn, for a page that cannot draw. `__restFamilies()` reads from the code in a console: the instancers and triangles of every family drawn whole (the sum of the chunks), and
  // those the camera's frustum meets now (a bounding sphere each; the camera is the one the last frame left, or its starting place).
  if (import.meta.env.DEV) {
    // 090 G1a: what the batching did, read from a console. `__restMerge(false)` turns per-object frustum culling off on every batch (`true` back on), to read triangles against main's.
    (globalThis as { __restMerge?: (cull?: boolean) => unknown }).__restMerge = (cull) => {
      const st = city?.buildings.mergeStats;
      if (cull !== undefined && city) for (const b of city.buildings.batches) b.mesh.perObjectFrustumCulled = cull;
      const mb = (n: number): number => Math.round((n / 1048576) * 100) / 100;
      if (!st || !city) return { batched: false, multiDraw: (gl as { extensions?: { has?: (n: string) => boolean } }).extensions?.has?.("WEBGL_multi_draw") === true };
      return {
        batched: true,
        multiDraw: true,
        inputs: st.inputs,
        merged: st.merged,
        split: st.split,
        kept: st.kept,
        keptBy: st.keptBy,
        canonicalMaterials: st.canonicalMaterials,
        batches: st.batches,
        distinctGeometries: st.distinctGeometries,
        instances: st.instances,
        vertices: st.vertices,
        indices: st.indices,
        batchesMB: mb(st.bytes),
        mainMB: mb(st.mainBytes),
        ratioToMain: Math.round((st.bytes / st.mainBytes) * 100) / 100,
        memoryRuleOk: st.bytes < 100 * 1048576,
        instancersLeft: city.buildings.instancers.length,
        reachEntries: city.buildings.reach.length,
        perObjectCull: city.buildings.batches[0]?.mesh.perObjectFrustumCulled ?? null,
      };
    };
    (globalThis as { __restFamilies?: () => { all: string; inView: string } }).__restFamilies = () => {
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      // 084 F2b: the reach is applied first, so in the low tier `all` is the chunks within reach (frustum ignored) and `inView` those that are also in the frustum.
      updateReach(true);
      return { all: perfFamilies(true), inView: perfFamilies(false) };
    };
  }
  let perfFrames = 0;
  let perfLabel = "before power";
  let perfSawPlan = false;
  // The break icon's point: the middle sample of the cut span's wire (where E2's sparks fly), in metres.
  const cutPoint = new Map<string, { x: number; y: number; z: number }>();
  for (const w of wires) cutPoint.set(w.id, { x: w.pts[(SAMPLES / 2) * 3]! / S, y: w.pts[(SAMPLES / 2) * 3 + 1]! / S, z: w.pts[(SAMPLES / 2) * 3 + 2]! / S });
  const cutAt = (spanId: string): { x: number; y: number; z: number } | null => cutPoint.get(spanId) ?? null;
  const iconCtx = { width: 0, height: 0, time: 0, layer, pxPerMetre: 0, pulseOf: flips.pulse, hover: null as string | null, relighting: false };
  return {
    setLoadPreview(p: LoadPreview | null) {
      preview = p;
      drawRev++;
    },
    draw(state: GridState, overlay: MapOverlay, timeSeconds: number) {
      const t0 = performance.now();
      const gap = t0 - perfLastStart;
      perfLastStart = t0;
      if (canvas.clientWidth !== drawnW || canvas.clientHeight !== drawnH) resize();
      const relT = overlay.relightT ?? 0;
      const plan_ = clock.update(state, overlay.relightT);
      if (readableNow(state)) standCircuit();
      updateReach(false);
      cueFlow = state.flowFrom;
      cueIds(cueScratch, overlay.hover ?? null, state.timers, state.clock);
      // 090 R: in Fastest a frame where nothing changed is not drawn, and one where only animations run is drawn at ANIMATION_HZ. The Relight is drawn every frame.
      let drawScene = true;
      if (onDemand) {
        const k = keyNow;
        k.px = camera.position.x;
        k.py = camera.position.y;
        k.pz = camera.position.z;
        k.qx = camera.quaternion.x;
        k.qy = camera.quaternion.y;
        k.qz = camera.quaternion.z;
        k.qw = camera.quaternion.w;
        k.zoom = camera.zoom;
        k.fov = camera.fov;
        k.proj0 = camera.projectionMatrix.elements[0]!;
        k.proj5 = camera.projectionMatrix.elements[5]!;
        k.width = size.width;
        k.height = size.height;
        k.state = state;
        k.preview = preview;
        k.hover = overlay.hover ?? null;
        k.highlight = overlay.highlight ?? null;
        k.focus = overlay.focus ?? null;
        let sig = cueScratch.length;
        for (let i = 0; i < cueScratch.length; i++) {
          const id = cueScratch[i]!;
          for (let j = 0; j < id.length; j++) sig = (Math.imul(sig, 31) + id.charCodeAt(j)) | 0;
        }
        k.cues = sig;
        k.rev = drawRev;
        k.relighting = overlay.relightT !== undefined;
        const changed = !keyHeld || !sameDrawKey(keyDrawn, k);
        // Alive in the scene: a powered line's pulses, a spark, a blow or a particle, a flicker (brownout), the cue's motion, the Relight. Alive in the overlay alone: the idle pulse, a timer's ring.
        const sceneAnim = state.powered.size > 0 || state.sparking.size > 0 || state.brownout || cueScratch.length > 0 || blows.length > 0 || (fx?.alive() ?? 0) > 0 || fxMode === "all" || plan_ !== null;
        // The overlay's time-driven pieces: a timer's ring, an icon's idle pulse, a dark goal's star, name pill and edge arrow (pulse < 1 on the last drawn markers).
        let overlayAnim = state.timers.size > 0;
        for (let i = 0; i < icons.length && !overlayAnim; i++) overlayAnim = icons[i]!.idle !== undefined;
        for (let i = 0; i < markers.length && !overlayAnim; i++) overlayAnim = markers[i]!.pulse < 1;
        if (!drawDue(keyHeld ? keyDrawn : null, k, sceneAnim || overlayAnim, timeSeconds, lastDrawnS, ANIMATION_HZ)) {
          lastCalls = 0;
          lastTriangles = 0;
          pushTiming(renderRing, 0);
          pushTiming(overlayRing, 0);
          pushTiming(drawRing, performance.now() - t0);
          return;
        }
        drawScene = changed || k.relighting || sceneAnim;
        copyDrawKey(keyDrawn, k);
        keyHeld = true;
        lastDrawnS = timeSeconds;
      }
      if (drawScene) {
        cueLayer.update(cueScratch, preview);
        drawLive(state, plan_, relT, timeSeconds);
        drawFx(state, plan_, relT, timeSeconds);
      }
      if (skyCam) {
        // 081 SK, dev only: the rig's place, level and pitched up (the picking and the overlay are not meant to be used in this view).
        camera.rotation.set((SKY_CAM_PITCH_DEG * Math.PI) / 180, 0, 0, "YXZ");
        camera.updateMatrixWorld(true);
      }
      const tRender = performance.now();
      if (!drawScene) {
        // Only the overlay's idle pulse moved: the city keeps its last frame.
        lastCalls = 0;
        lastTriangles = 0;
      } else if (test.city !== "none") {
        const timing = gl2 !== null && timerExt !== null;
        let started = false;
        if (timing) {
          pollGpu();
          if (!gpuPending) {
            gpuQuery ??= gl2.createQuery();
            gl2.beginQuery(timerExt.TIME_ELAPSED_EXT, gpuQuery);
            started = true;
          }
        }
        gl.render(scene, camera);
        if (started) {
          gl2!.endQuery(timerExt!.TIME_ELAPSED_EXT);
          gpuPending = true;
        }
        lastCalls = gl.info.render.calls;
        lastTriangles = gl.info.render.triangles;
      } else {
        lastCalls = 0;
        lastTriangles = 0;
      }
      pushTiming(renderRing, performance.now() - tRender);
      if (perf && plan_ !== null) {
        perfSawPlan = true;
        perfFrames = PERF_FRAMES;
      } else if (perf && perfSawPlan && perfFrames === PERF_FRAMES) {
        perfSawPlan = false;
        perfLabel = "after the Relight";
        perfFrames = 0;
      }
      if (perf && city && modelsLoaded && perfFrames < PERF_FRAMES) {
        perfGap[perfFrames] = gap;
        perfMs[perfFrames++] = performance.now() - t0;
        if (perfFrames === PERF_FRAMES) {
          const sorted = Float64Array.from(perfMs).sort();
          console.info(`perf=1 (${perfLabel}): quality=${quality.tier} (${quality.reason}; ${quality.renderer ?? "renderer hidden"}), ${pool?.lights.length ?? 0} street lights, ${gl.info.render.calls} draw calls, ${gl.info.render.triangles} triangles, ${gl.info.programs?.length ?? 0} programs, median frame ${sorted[PERF_FRAMES >> 1]!.toFixed(2)} ms (CPU, draw call to render end), after ${PERF_FRAMES} frames, fx=${fxMode === "all" ? "all: every cut sparks whatever its state (measure only)" : fxMode} (${fx?.alive() ?? 0} particles; ${fx?.peaks() ?? "none"})`);
          const gaps = Float64Array.from(perfGap).sort();
          console.info(`perf=1 (${perfLabel}) whole frame: median interval between draw calls ${gaps[PERF_FRAMES >> 1]!.toFixed(2)} ms (includes GPU waits and the overlay), canvas ${canvas.width} x ${canvas.height} px, pixel ratio ${gl.getPixelRatio()}`);
          console.info(`perf=1 (${perfLabel}) ${perfFamilies()}`);
        }
      }
      const tOverlay = performance.now();
      if (overlayLayer?.ctx && !test.overlay) {
        if (!overlayBlank) {
          overlayLayer.ctx.setTransform(1, 0, 0, 1, 0, 0);
          overlayLayer.ctx.clearRect(0, 0, overlayLayer.canvas.width, overlayLayer.canvas.height);
          overlayBlank = true;
        }
      } else if (overlayLayer?.ctx) {
        overlayBlank = false;
        iconCtx.width = size.width;
        iconCtx.height = size.height;
        iconCtx.time = timeSeconds;
        iconCtx.pxPerMetre = rig.getScale() * S;
        iconCtx.hover = overlay.hover ?? null;
        iconCtx.relighting = overlay.relightT !== undefined;
        icons = overlayIcons(converted, state, project, iconCtx);
        sceneryDropPoints ??= sceneryDrops(converted, layer);
        const sceneryBulbs = overlaySceneryIcons(converted, state, project, iconCtx, icons, sceneryDropPoints);
        breaks = overlayBreaks(converted, state, cutAt, project, iconCtx);
        if (!spots) {
          const heights = buildingHeights(plan);
          spots = goalSpots(converted, layer, plan.layers.buildings?.buildings ?? [], (id) => heights.get(id)?.height_m ?? 6);
        }
        free.left = insets.left ?? 0;
        free.top = insets.top ?? 0;
        free.right = size.width - (insets.right ?? 0);
        free.bottom = size.height - (insets.bottom ?? 0);
        markers = goalMarkers(converted, state, spots, project, iconCtx, free);
        const labels = overlayLabels(icons, breaks, preview, state, ratings, overlay.relightT !== undefined, overlay.hover ?? null, loads);
        for (const l of sceneryLabels(sceneryBulbs)) labels.push(l);
        symbolList = overlaySymbols(nodeById, icons, breaks, labels, markers, targetSet);
        paintOverlay(overlayLayer.ctx, Math.min(Math.max(dpr, 1), 2), size.width, size.height, icons, breaks, labels, timeSeconds, overlay.hover ?? null, overlay.highlight ?? null, markers, overlay.focus ?? null, sceneryBulbs);
        if (fxMode === "all") {
          // The measure-only notice, in the corner of the overlay canvas (the overlay is scaled by the same ratio as above).
          const c = overlayLayer.ctx;
          c.save();
          c.setTransform(Math.min(Math.max(dpr, 1), 2), 0, 0, Math.min(Math.max(dpr, 1), 2), 0, 0);
          c.font = "12px sans-serif";
          c.fillStyle = "#ffb347";
          c.fillText("fx=all: every cut sparks whatever its state (measure only)", 10, size.height - 10);
          c.restore();
        }
        pushTiming(overlayRing, performance.now() - tOverlay);
      }
      if (!overlayLayer?.ctx || !test.overlay) pushTiming(overlayRing, 0);
      pushTiming(drawRing, performance.now() - t0);
    },
    renderStats(): RenderStats | null {
      const drawMs = medianOf(drawRing);
      if (drawMs === null) return null;
      return {
        calls: lastCalls,
        triangles: lastTriangles,
        drawMs,
        renderMs: medianOf(renderRing) ?? 0,
        overlayMs: medianOf(overlayRing) ?? 0,
        gpuMs: timerExt ? medianOf(gpuRing, 10) : null,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        pixelRatio: gl.getPixelRatio(),
      };
    },
    setRenderTest(next: RenderTest) {
      test = { city: next.city, overlay: next.overlay };
      drawRev++;
      reachDirty = true;
    },
    setMoonBrightness(percent: MoonPercent) {
      setMoonBrightnessRig(scene, percent);
      drawRev++;
    },
    symbols: () => symbolList,
    goalArrowAt: (x, y) => goalArrowHit(markers, x, y),
    hitTest(x, y) {
      if (goalArrowHit(markers, x, y) !== null) return null;
      return cityHit(x, y, { width: size.width, height: size.height, blockers, icons, breaks, pick: (px, py) => picker.hitTest(px, py) });
    },
    resize,
    setInsets(next) {
      insets = { ...next };
      drawRev++;
      rig.resize(Math.max(canvas.clientWidth, 1), Math.max(canvas.clientHeight, 1), insets);
    },
    notify(event) {
      if (!fx || event.type !== "fuse:blown") return;
      drawRev++;
      const e = event.payload;
      const paths = e.lamps ? e.lamps.map((l) => l.path) : e.path.length > 0 ? [e.path] : [];
      if (blows.length < 8) blows.push(blowOf(e.faultId, e.nodeId, paths, false));
    },
    setBlockers(rects) {
      blockers = rects.map((r) => ({ ...r }));
      picker.setBlockers(rects);
    },
    placeAt(x, y) {
      if (goalArrowHit(markers, x, y) !== null) return null;
      if (x < 0 || y < 0 || x > size.width || y > size.height) return null;
      for (const r of blockers) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return null;
      let best: string | null = null;
      let bestD = Math.max(OVERLAY_HIT_PX, 48);
      const s = { x: 0, y: 0 };
      for (const [id, p] of lampPlaces) {
        if (!project(p.x / S, p.y / S, p.z / S, s)) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) {
          best = id;
          bestD = d;
        }
      }
      return best;
    },
    getPan: () => rig.getPan(),
    setPan: (x, y) => rig.setPan(x, y),
    resetView: () => rig.resetView(),
    getScale: () => rig.getScale(),
    zoomStep: (d, x, y) => rig.zoomStep(d, x, y),
    fitWhole: () => rig.resetView(),
    centreOn(nodeId) {
      const p = lampPlaces.get(nodeId) ?? (nodePiece.get(nodeId)?.position ?? null);
      return p ? rig.centreOn(p.x, p.z) : rig.getPan();
    },
    dispose() {
      disposed = true;
      releaseSky(scene);
      overlayLayer?.remove();
      setRendererMode(gl, "night");
      if (city) {
        scene.remove(city.group);
        city.dispose();
        city = null;
      }
      freeWindows();
      circuit?.dispose();
      circuit = null;
      glowMesh.dispose();
      pulseMesh.dispose();
      fx?.dispose();
      for (const g of geoms) g.dispose();
      for (const m of mats) m.dispose();
      ground.geometry.dispose();
      (ground.material as Material).dispose();
      scene.remove(live, pickGroup, ground);
    },
  };
}

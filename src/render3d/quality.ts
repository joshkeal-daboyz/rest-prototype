/**
 * Choosing the city view's quality tier (ticket 084 F1). `chooseQuality` is pure; the page reads its signals once, before any context for
 * the view is made (antialias is fixed when a context is created), and keeps the choice for the page's life.
 * No Three import: the tier is known before the renderer exists.
 */
import type { Object3D } from "three";
import { QUALITY_PARAM, isQualityTier, type QualityChoice, type QualitySignals, type QualityTier } from "../core";

/** Intel UHD / HD Graphics (not Iris): Fast. */
export const LOW_GPU = /\b(?:UHD|HD) Graphics/i;

/** Mobile GPUs and software renderers: Fastest (ticket 090 L1b), tested before LOW_GPU. */
export const LOWEST_GPU = /\bMali\b|\bAdreno\b|PowerVR|SwiftShader|llvmpipe|Microsoft Basic Render/i;

/** A browser's `deviceMemory` at or under this reads as a small machine. */
export const LOW_MEMORY_GB = 4;

export const QUALITY_SETTINGS: Record<QualityTier, { maxPixelRatio: number; antialias: boolean; streetLightsMax: number; reachM: number; maxFps: number }> = {
  // high is today's values; 32 is windows.ts's STREET_LIGHTS_MAX (kept as the final clamp where the pool is made).
  // reachM (084 F2b): how far from the look-at point the low tier draws chunks, in metres; the high tier draws all.
  high: { maxPixelRatio: 2, antialias: true, streetLightsMax: 32, reachM: Infinity, maxFps: Infinity },
  low: { maxPixelRatio: 1, antialias: false, streetLightsMax: 8, reachM: 120, maxFps: Infinity },
  // lowest (090 L1b, Fastest): a reach near the frame is the triangle lever; maxFps is read by main.ts (L1c), the view does not cap itself.
  lowest: { maxPixelRatio: 1, antialias: false, streetLightsMax: 8, reachM: 60, maxFps: 30 },
};

/** A chunk of the city the reach may hide (084 F2b): its bounding sphere on the ground (centre x and z, radius, in world units) and the object whose `visible` it sets. */
export interface ReachChunk {
  readonly object: { visible: boolean };
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

/** A box on the ground that is always drawn (the puzzle's frame), in the chunks' units. */
export interface ReachKeep {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/**
 * Show each chunk whose sphere comes within `reach` of the look-at point on the ground, or meets `keep` whatever its distance; hide the rest. `reach` of Infinity shows all.
 * Allocation-free; it runs when the camera moves, never every frame.
 */
export function reachVisible(chunks: readonly ReachChunk[], target: { x: number; z: number }, reach: number, keep: ReachKeep | null): void {
  for (const c of chunks) {
    let on = Math.hypot(c.x - target.x, c.z - target.z) - c.r <= reach;
    if (!on && keep) on = c.x >= keep.minX - c.r && c.x <= keep.maxX + c.r && c.z >= keep.minY - c.r && c.z <= keep.maxY + c.r;
    c.object.visible = on;
  }
}

/**
 * Stop a built, still subtree recomputing its matrices every frame (084 F2b). Places every matrix once, then sets `matrixAutoUpdate` false on `root` and every descendant, and
 * `matrixWorldAutoUpdate` false on `root` so the renderer's walk skips the subtree. Instance matrices are buffers and are unaffected. Call it again on a subtree added later.
 */
export function freezeStatic(root: Object3D): void {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    o.matrixAutoUpdate = false;
  });
  root.matrixWorldAutoUpdate = false;
}

export function chooseQuality(s: QualitySignals): QualityChoice {
  const renderer = s.renderer;
  if (s.address) return { tier: s.address, reason: "address", renderer };
  if (s.saved) return { tier: s.saved, reason: "saved", renderer };
  if (renderer !== null && LOWEST_GPU.test(renderer)) return { tier: "lowest", reason: "gpu", renderer };
  if (renderer !== null && LOW_GPU.test(renderer)) return { tier: "low", reason: "gpu", renderer };
  if (s.deviceMemoryGb !== null && s.deviceMemoryGb <= LOW_MEMORY_GB) return { tier: "low", reason: "memory", renderer };
  return { tier: "high", reason: "default", renderer };
}

/** `quality=lowest`, `quality=low` or `quality=high` in a query string, exact values only. */
export function qualityFromAddress(search: string): QualityTier | null {
  const v = new URLSearchParams(search).get(QUALITY_PARAM);
  return isQualityTier(v) ? v : null;
}

/** The GPU string from a throwaway 1 x 1 context, released at once; null if there is no WebGL or the browser hides it. */
function gpuRenderer(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = (info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) as unknown;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return typeof raw === "string" && raw !== "" ? raw : null;
  } catch {
    return null;
  }
}

export function qualitySignals(search: string, saved: QualityTier | null): QualitySignals {
  const mem = typeof navigator !== "undefined" ? (navigator as { deviceMemory?: number }).deviceMemory : undefined;
  return { address: qualityFromAddress(search), saved, renderer: gpuRenderer(), deviceMemoryGb: typeof mem === "number" ? mem : null };
}

let page: QualityChoice | null = null;

/** Chooses once per page and keeps it; later calls return the first choice. */
export function initPageQuality(saved: QualityTier | null): QualityChoice {
  if (page === null) page = chooseQuality(qualitySignals(typeof location !== "undefined" ? location.search : "", saved));
  return page;
}

/** The page's choice; chooses with no saved setting if nothing called `initPageQuality` first. */
export function pageQuality(): QualityChoice {
  return page ?? initPageQuality(null);
}

/** Frames in a timing ring (090 D1). */
export const TIMING_FRAMES = 60;

/** A fixed ring of timings in ms, allocation-free to push (090 D1). */
export interface TimingRing {
  readonly buf: Float64Array;
  /** Timings pushed so far, counting past the ring's size. */
  count: number;
}

export function createTimingRing(): TimingRing {
  return { buf: new Float64Array(TIMING_FRAMES), count: 0 };
}

export function pushTiming(ring: TimingRing, ms: number): void {
  ring.buf[ring.count % TIMING_FRAMES] = ms;
  ring.count++;
}

/** The median of the ring's last timings, or null while fewer than `min` have been pushed. Allocates: call it on request, never per frame. */
export function medianOf(ring: TimingRing, min: number = TIMING_FRAMES): number | null {
  const n = Math.min(ring.count, TIMING_FRAMES);
  if (n < min || n === 0) return null;
  const sorted = Float64Array.from(ring.buf.subarray(0, n)).sort();
  return sorted[n >> 1]!;
}

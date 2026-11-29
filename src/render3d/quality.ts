/**
 * Choosing the city view's quality tier (ticket 084 F1). `chooseQuality` is pure; the page reads its signals once, before any context for
 * the view is made (antialias is fixed when a context is created), and keeps the choice for the page's life.
 * No Three import: the tier is known before the renderer exists.
 */
import { QUALITY_PARAM, isQualityTier, type QualityChoice, type QualitySignals, type QualityTier } from "../core";

/** Intel UHD / HD Graphics (not Iris), software renderers, and mobile GPUs. */
export const LOW_GPU = /\b(?:UHD|HD) Graphics|SwiftShader|llvmpipe|Microsoft Basic Render|\bMali\b|\bAdreno\b|PowerVR/i;

/** A browser's `deviceMemory` at or under this reads as a small machine. */
export const LOW_MEMORY_GB = 4;

export const QUALITY_SETTINGS: Record<QualityTier, { maxPixelRatio: number; antialias: boolean; streetLightsMax: number }> = {
  // high is today's values; 32 is windows.ts's STREET_LIGHTS_MAX (kept as the final clamp where the pool is made).
  high: { maxPixelRatio: 2, antialias: true, streetLightsMax: 32 },
  low: { maxPixelRatio: 1, antialias: false, streetLightsMax: 8 },
};

export function chooseQuality(s: QualitySignals): QualityChoice {
  const renderer = s.renderer;
  if (s.address) return { tier: s.address, reason: "address", renderer };
  if (s.saved) return { tier: s.saved, reason: "saved", renderer };
  if (renderer !== null && LOW_GPU.test(renderer)) return { tier: "low", reason: "gpu", renderer };
  if (s.deviceMemoryGb !== null && s.deviceMemoryGb <= LOW_MEMORY_GB) return { tier: "low", reason: "memory", renderer };
  return { tier: "high", reason: "default", renderer };
}

/** `quality=low` or `quality=high` in a query string, exact values only. */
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

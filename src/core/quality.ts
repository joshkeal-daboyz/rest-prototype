/**
 * The city view's quality tier (ticket 084 F, re-cut 29 Nov 2026 for Alice's device). Types and constants only: the choice is made by
 * `chooseQuality` in `src/render3d/quality.ts` (F1), and the player's saved setting is written by the ui (F3).
 *
 * Josh, 29 Nov 2026, relaying Alice: "She has a 5 year old msft surface 128GB. Not the pro version." The tier exists so a machine of that
 * class (Intel UHD 615 class graphics, a high-DPI screen) draws a cheaper city, chosen for her without a setting she has to find.
 */

/** `lowest` is Fastest (ticket 090 L1, Josh 29 Nov 2026: "Fastest (Recommended)"), the cheapest city, for mobile GPUs such as the Chromebook's Mali-G52; `low` is the cheaper city (F1's knobs, then F2b's reach); `high` is the city as drawn before ticket 084 F. */
export type QualityTier = "lowest" | "low" | "high";

export const QUALITY_TIERS: readonly QualityTier[] = ["lowest", "low", "high"];

/** The address switch, in every build: `quality=lowest`, `quality=low` or `quality=high`. Any other value is ignored. */
export const QUALITY_PARAM = "quality" as const;

/** Where the ui keeps the player's choice (F3): the string `"lowest"`, `"low"` or `"high"`; absent means "choose for me". A build before 090 L1 reads a stored `"lowest"` as absent. */
export const QUALITY_STORAGE_KEY = "rest-circuits.quality.v1" as const;

/** Why a tier was chosen, first match wins, in this order. */
export type QualityReason = "address" | "saved" | "gpu" | "memory" | "default";

/** What the page knows when it chooses, before any WebGL context for the view is made (antialias is fixed at creation). */
export interface QualitySignals {
  /** `quality=` from the address, or null. */
  address: QualityTier | null;
  /** The player's saved setting (F3), or null. */
  saved: QualityTier | null;
  /** The GPU renderer string (`UNMASKED_RENDERER_WEBGL`, else `RENDERER`) from a throwaway context, or null if the browser hides it or has no WebGL. */
  renderer: string | null;
  /** `navigator.deviceMemory` in GB, or null where the browser has none. Chromium reports at most 8, so an 8 GB machine reads 8. */
  deviceMemoryGb: number | null;
}

export interface QualityChoice {
  tier: QualityTier;
  reason: QualityReason;
  /** The renderer string the choice saw (for `perf=1` and the ui's "Auto" label), or null. */
  renderer: string | null;
}

/** True for `"lowest"`, `"low"` and `"high"` only: the guard for an address value or a stored string. */
export function isQualityTier(v: unknown): v is QualityTier {
  return v === "lowest" || v === "low" || v === "high";
}

// ---- Ticket 090 D: the on-device test (types only) ----
//
// Josh, 29 Nov 2026: "Fast mode did not help the chrome book. It's running at 5 FPS." A quarter-size window changed little (his card:
// "Little change"), so the cost is per frame, not per pixel. These types let him split that cost on the device with the menu alone:
// what the frame's script takes, what the city's draw call takes, and what the frame waits for, with the city or the overlay switched off.

/** Which part of the city the view draws in the test: all of it (as the tier says), only the chunks that meet the puzzle's frame, or none (no `gl.render`). */
export type CityDrawTest = "all" | "puzzle" | "none";

export const CITY_DRAW_TESTS: readonly CityDrawTest[] = ["all", "puzzle", "none"];

/** The test's two switches. Live (no reload) and never saved: a reload puts both back to `RENDER_TEST_OFF`. */
export interface RenderTest {
  city: CityDrawTest;
  /** False: the overlay canvas is cleared once and not painted again until the switch is back on. Clicks still pick as before. */
  overlay: boolean;
}

/** The test switched off: the game as it is. */
export const RENDER_TEST_OFF: Readonly<RenderTest> = { city: "all", overlay: true };

/**
 * What the view measured, medians over its last 60 drawn frames, in ms of wall time on the page's main thread, and the last frame's counts.
 * Calls and triangles are `renderer.info.render` of the last `gl.render` (0 when the city is not drawn).
 */
export interface RenderStats {
  calls: number;
  triangles: number;
  /** The view's whole `draw()`: the live layer, the effects, the reach, `gl.render` and the overlay. */
  drawMs: number;
  /** `gl.render` alone (the scene's matrix walk and the WebGL calls handed to the browser; not the GPU's own work). */
  renderMs: number;
  /** Building and painting the overlay canvas (icons, labels, markers) alone. */
  overlayMs: number;
  /** The GPU's time for `gl.render`, from `EXT_disjoint_timer_query_webgl2` where the browser offers it; null where it does not. */
  gpuMs: number | null;
  /** The view's canvas in device pixels, and its pixel ratio. */
  canvasWidth: number;
  canvasHeight: number;
  pixelRatio: number;
}

/** The detailed readout's numbers (D2): main.ts's frame loop plus the view's stats. */
export interface FrameDetails {
  /** Frames per second, as the plain readout (084 F3's `frameRate`). */
  fps: number;
  /** Median interval between frames, ms. */
  frameMs: number;
  /** Median of main.ts's whole frame callback (play, the ui, the view's draw), ms. `frameMs` less this is what the frame waits for. */
  scriptMs: number;
  tier: QualityTier;
  /** Null before the view has drawn 60 frames, or when there is no 3D view. */
  render: RenderStats | null;
}

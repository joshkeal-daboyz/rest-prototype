/**
 * The city view's quality tier (ticket 084 F, re-cut 29 Nov 2026 for Alice's device). Types and constants only: the choice is made by
 * `chooseQuality` in `src/render3d/quality.ts` (F1), and the player's saved setting is written by the ui (F3).
 *
 * Josh, 29 Nov 2026, relaying Alice: "She has a 5 year old msft surface 128GB. Not the pro version." The tier exists so a machine of that
 * class (Intel UHD 615 class graphics, a high-DPI screen) draws a cheaper city, chosen for her without a setting she has to find.
 */

/** `low` is the cheaper city (F1's knobs, then F2b's reach); `high` is the city as drawn before ticket 084 F. */
export type QualityTier = "low" | "high";

export const QUALITY_TIERS: readonly QualityTier[] = ["low", "high"];

/** The address switch, in every build: `quality=low` or `quality=high`. Any other value is ignored. */
export const QUALITY_PARAM = "quality" as const;

/** Where the ui keeps the player's choice (F3): the string `"low"` or `"high"`; absent means "choose for me". */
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

/** True for `"low"` and `"high"` only: the guard for an address value or a stored string. */
export function isQualityTier(v: unknown): v is QualityTier {
  return v === "low" || v === "high";
}

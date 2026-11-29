/**
 * The Graphics setting and the frame-rate readout (ticket 084 F3). Pure: the storage is passed in, nothing reads the DOM or the
 * renderer. The tier the page chose comes from render3d's `pageQuality()` through main.ts, never by importing render3d here.
 */

import { isQualityTier, QUALITY_STORAGE_KEY, type QualityTier } from "../core";

/** The part of localStorage the setting needs: read, write and remove. The real localStorage has all three. */
export interface QualityStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** The saved tier: `"low"` or `"high"`. Null means Auto (the page chooses), and also anything else stored, or a storage that throws. */
export function readQuality(storage: QualityStorage | null | undefined): QualityTier | null {
  if (!storage) return null;
  try {
    const value = storage.getItem(QUALITY_STORAGE_KEY);
    return isQualityTier(value) ? value : null;
  } catch {
    return null;
  }
}

/** Stores the tier, or removes the saved choice for Auto. Returns false (and does not throw) when storage is missing or refuses. */
export function writeQuality(storage: QualityStorage | null | undefined, tier: QualityTier | null): boolean {
  if (!storage) return false;
  try {
    if (tier === null) storage.removeItem(QUALITY_STORAGE_KEY);
    else storage.setItem(QUALITY_STORAGE_KEY, tier);
    return true;
  } catch {
    return false;
  }
}

/**
 * Frames per second from the frame intervals (ms): 1000 over the median interval. Intervals that are not finite or not above
 * zero are left out; with none left the rate is 0.
 */
export function frameRate(intervalsMs: readonly number[]): number {
  const xs = intervalsMs.filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (xs.length === 0) return 0;
  const mid = xs.length >> 1;
  const median = xs.length % 2 === 1 ? xs[mid]! : (xs[mid - 1]! + xs[mid]!) / 2;
  return 1000 / median;
}

/** The Graphics options in the sound popover, in order. `value` null is Auto. The Auto label names the tier the page chose. */
export interface GraphicsOption {
  value: QualityTier | null;
  label: string;
}

/** The player-facing name of each tier: "Fast" is the cheaper city, "Sharp" the full one. */
export const TIER_WORD: Record<QualityTier, string> = { low: "Fast", high: "Sharp" };

export function graphicsOptions(chosen: QualityTier): readonly GraphicsOption[] {
  return [
    { value: null, label: `Auto (${TIER_WORD[chosen]})` },
    { value: "low", label: TIER_WORD.low },
    { value: "high", label: TIER_WORD.high },
  ];
}

/** The note under the Graphics row: a change takes effect on a reload, because antialias is fixed when the context is made. */
export const GRAPHICS_NOTE = "Changing this reloads the page.";

/** The "Show frame rate" choice is kept under its own key, off by default. */
export const FRAME_RATE_STORAGE_KEY = "rest-circuits.frame-rate.v1";

export function readFrameRateShown(storage: QualityStorage | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(FRAME_RATE_STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

export function writeFrameRateShown(storage: QualityStorage | null | undefined, on: boolean): boolean {
  if (!storage) return false;
  try {
    if (on) storage.setItem(FRAME_RATE_STORAGE_KEY, "on");
    else storage.removeItem(FRAME_RATE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** The readout's text: the whole frames per second. */
export function frameRateText(fps: number): string {
  return `${Math.round(fps)} fps`;
}

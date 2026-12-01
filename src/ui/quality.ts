/**
 * The Graphics setting and the frame-rate readout (ticket 084 F3). Pure: the storage is passed in, nothing reads the DOM or the
 * renderer. The tier the page chose comes from render3d's `pageQuality()` through main.ts, never by importing render3d here.
 */

import { isQualityTier, MOON_BRIGHTNESS, MOON_STORAGE_KEY, QUALITY_STORAGE_KEY, type FrameDetails, type MoonPercent, type QualityTier } from "../core";

/** The part of localStorage the setting needs: read, write and remove. The real localStorage has all three. */
export interface QualityStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** The saved tier: `"lowest"`, `"low"` or `"high"`. Null means Auto (the page chooses), and also anything else stored, or a storage that throws. */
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
  const median = medianMs(intervalsMs.filter((x) => Number.isFinite(x) && x > 0));
  return median === 0 ? 0 : 1000 / median;
}

/** The median of the finite values (ms); 0 for none. The detailed readout's frame and script medians (090 D2). */
export function medianMs(values: readonly number[]): number {
  const xs = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (xs.length === 0) return 0;
  const mid = xs.length >> 1;
  return xs.length % 2 === 1 ? xs[mid]! : (xs[mid - 1]! + xs[mid]!) / 2;
}

/** The Graphics options in the sound popover, in order. `value` null is Auto. The Auto label names the tier Auto would choose. */
export interface GraphicsOption {
  value: QualityTier | null;
  label: string;
}

/** The player-facing name of each tier (090 L1, Q1): "Fastest" is the cheapest city, "Fast" the cheaper one, "High" the full one. Auto's label uses these too. */
export const TIER_WORD: Record<QualityTier, string> = { lowest: "Fastest", low: "Fast", high: "High" };

/**
 * The Graphics row, in order: Auto, then Fastest, Fast and High. `auto` is the tier Auto would choose with no saved setting. Auto's label
 * names it whatever is saved; the pressed button still shows the saved choice.
 */
export function graphicsOptions(auto: QualityTier): readonly GraphicsOption[] {
  return [
    { value: null, label: `Auto (${TIER_WORD[auto]})` },
    { value: "lowest", label: TIER_WORD.lowest },
    { value: "low", label: TIER_WORD.low },
    { value: "high", label: TIER_WORD.high },
  ];
}

/**
 * Whether the frame at `now` is drawn (090 L1c). Every frame when `maxFps` is Infinity; else once `1000 / maxFps - 2` ms have passed since the
 * last drawn frame. The 2 ms is slack, so a 60 Hz screen draws every second vsync (33 ms) and does not drift down to 20 fps.
 */
export function frameDue(now: number, lastDrawn: number, maxFps: number): boolean {
  if (maxFps === Infinity) return true;
  return now - lastDrawn >= 1000 / maxFps - 2;
}

/** The note under the Graphics row: a change takes effect on a reload, because antialias is fixed when the context is made. */
export const GRAPHICS_NOTE = "Changing this reloads the page.";

/** A brightness clamped to the slider's range (ticket 092). Not rounded: a saved value off the step is kept as it is. */
export function clampMoon(percent: number): MoonPercent {
  return Math.min(MOON_BRIGHTNESS.max, Math.max(MOON_BRIGHTNESS.min, percent));
}

/**
 * The saved night brightness (ticket 092). Absent, blank, not a number or a refusing storage reads the default; a number out of range reads
 * as the nearest end of the range.
 */
export function readMoonBrightness(storage: QualityStorage | null | undefined): MoonPercent {
  if (!storage) return MOON_BRIGHTNESS.default;
  let raw: string | null;
  try {
    raw = storage.getItem(MOON_STORAGE_KEY);
  } catch {
    return MOON_BRIGHTNESS.default;
  }
  if (typeof raw !== "string" || raw.trim() === "") return MOON_BRIGHTNESS.default;
  const n = Number(raw);
  return Number.isFinite(n) ? clampMoon(n) : MOON_BRIGHTNESS.default;
}

/** Stores the brightness as a whole-number decimal string. Returns false (and does not throw) when storage is missing or refuses. */
export function writeMoonBrightness(storage: QualityStorage | null | undefined, percent: MoonPercent): boolean {
  if (!storage || !Number.isFinite(percent)) return false;
  try {
    storage.setItem(MOON_STORAGE_KEY, String(Math.round(clampMoon(percent))));
    return true;
  } catch {
    return false;
  }
}

/** The brightness for a slider value (ticket 092). Junk or an empty value gives null; a number is clamped to the range. */
export function sliderToMoon(value: string | number): MoonPercent | null {
  if (value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return clampMoon(n);
}

/** The "Show frame rate" choice is kept under its own key, off by default. */
export const FRAME_RATE_STORAGE_KEY = "rest-circuits.frame-rate.v1";

export function readFrameRateShown(storage: QualityStorage | null | undefined): boolean {
  return readFlag(storage, FRAME_RATE_STORAGE_KEY);
}

export function writeFrameRateShown(storage: QualityStorage | null | undefined, on: boolean): boolean {
  return writeFlag(storage, FRAME_RATE_STORAGE_KEY, on);
}

/** The "Show details" choice (090 D2): the two-line readout and the performance test rows. Its own key, off by default. */
export const FRAME_DETAILS_STORAGE_KEY = "rest-circuits.frame-details.v1";

export function readFrameDetailsShown(storage: QualityStorage | null | undefined): boolean {
  return readFlag(storage, FRAME_DETAILS_STORAGE_KEY);
}

export function writeFrameDetailsShown(storage: QualityStorage | null | undefined, on: boolean): boolean {
  return writeFlag(storage, FRAME_DETAILS_STORAGE_KEY, on);
}

/**
 * "Show Tips/Tutorials" (093 U3): on by default. Only a saved "off" reads off; absent, junk and a refusing storage read on. Clear progress does not touch it.
 * Unlike the flags above, which are off by default.
 */
export const TIPS_STORAGE_KEY = "rest-circuits.tips.v1";

export function readTipsShown(storage: QualityStorage | null | undefined): boolean {
  if (!storage) return true;
  try {
    return storage.getItem(TIPS_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeTipsShown(storage: QualityStorage | null | undefined, on: boolean): boolean {
  if (!storage) return false;
  try {
    storage.setItem(TIPS_STORAGE_KEY, on ? "on" : "off");
    return true;
  } catch {
    return false;
  }
}

function readFlag(storage: QualityStorage | null | undefined, key: string): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(key) === "on";
  } catch {
    return false;
  }
}

function writeFlag(storage: QualityStorage | null | undefined, key: string, on: boolean): boolean {
  if (!storage) return false;
  try {
    if (on) storage.setItem(key, "on");
    else storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** The readout's text: the whole frames per second. */
export function frameRateText(fps: number): string {
  return `${Math.round(fps)} fps`;
}

/** A whole number with a comma every three digits, as in "1,104". */
function grouped(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * The detailed readout's two lines (090 D2), for reading off a photo. Line one: fps, frame, script and wait (frame less script, never
 * below 0). Line two: the view's draw split, the GPU time (`gpu -` where the browser gives none), calls, triangles, the canvas and the tier.
 * With no render stats the second line is the tier alone. Joined with a newline; the readout shows it as two lines.
 */
export function frameDetailsText(d: FrameDetails): string {
  const wait = Math.max(0, d.frameMs - d.scriptMs);
  const first = `${Math.round(d.fps)} fps · frame ${Math.round(d.frameMs)} ms · script ${Math.round(d.scriptMs)} ms · wait ${Math.round(wait)} ms`;
  const r = d.render;
  if (r === null) return `${first}\n${TIER_WORD[d.tier]}`;
  const gpu = r.gpuMs === null ? "gpu -" : `gpu ${Math.round(r.gpuMs)} ms`;
  const tris = `${(r.triangles / 1_000_000).toFixed(2)} M tris`;
  const draw = `draw ${Math.round(r.drawMs)} (render ${Math.round(r.renderMs)}, overlay ${Math.round(r.overlayMs)})`;
  const second = `${draw} · ${gpu} · ${grouped(r.calls)} calls · ${tris} · ${Math.round(r.canvasWidth)} x ${Math.round(r.canvasHeight)} · ${TIER_WORD[d.tier]}`;
  return `${first}\n${second}`;
}

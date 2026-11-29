/**
 * Drawing only what changed (ticket 090 R, the Fastest tier). The view fills a `DrawKey` from what it already holds each frame; `drawDue` says whether the frame is drawn.
 * Pure and allocation-free: the key is one object the view keeps and copies into in place.
 */

/** The animation rate in Fastest when nothing but animations are alive (Josh's card: "15 a second"). */
export const ANIMATION_HZ = 15;

/** Slack on the period, in seconds, so a 30 a second caller (33.3 ms steps) is not pushed to every third frame by jitter. */
const SLACK_S = 0.002;

export interface DrawKey {
  /** Camera position, quaternion, zoom, field of view and the projection's two scales. */
  px: number;
  py: number;
  pz: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  zoom: number;
  fov: number;
  proj0: number;
  proj5: number;
  width: number;
  height: number;
  /** The GridState reference, the load preview's, and the hover, highlight and focus ids. */
  state: object | null;
  preview: object | null;
  hover: string | null;
  highlight: string | null;
  focus: string | null;
  /** A hash of the cue's ids. */
  cues: number;
  /** A counter the view bumps when the scene or its switches changed under it: models, the circuit, insets, the test switches, a blow. */
  rev: number;
  relighting: boolean;
}

export function createDrawKey(): DrawKey {
  return {
    px: NaN, py: NaN, pz: NaN, qx: NaN, qy: NaN, qz: NaN, qw: NaN, zoom: NaN, fov: NaN, proj0: NaN, proj5: NaN, width: NaN, height: NaN,
    state: null, preview: null, hover: null, highlight: null, focus: null, cues: 0, rev: 0, relighting: false,
  };
}

export function copyDrawKey(to: DrawKey, from: DrawKey): void {
  Object.assign(to, from);
}

export function sameDrawKey(a: DrawKey, b: DrawKey): boolean {
  return (
    a.px === b.px && a.py === b.py && a.pz === b.pz && a.qx === b.qx && a.qy === b.qy && a.qz === b.qz && a.qw === b.qw && a.zoom === b.zoom && a.fov === b.fov &&
    a.proj0 === b.proj0 && a.proj5 === b.proj5 && a.width === b.width && a.height === b.height && a.state === b.state && a.preview === b.preview &&
    a.hover === b.hover && a.highlight === b.highlight && a.focus === b.focus && a.cues === b.cues && a.rev === b.rev && a.relighting === b.relighting
  );
}

/**
 * Whether the frame is drawn. `prev` is the key of the last drawn frame (null before the first), `next` this frame's.
 * A changed key, or a Relight running, is due at once; `animating` alone is due after 1 / rateHz; nothing else is ever due.
 */
export function drawDue(prev: DrawKey | null, next: DrawKey, animating: boolean, nowS: number, lastDrawnS: number, rateHz: number): boolean {
  if (prev === null || next.relighting || !sameDrawKey(prev, next)) return true;
  if (!animating) return false;
  return nowS - lastDrawnS >= 1 / rateHz - SLACK_S;
}

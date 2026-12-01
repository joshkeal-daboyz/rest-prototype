/**
 * The title backdrop's types (ticket 081 T1), types only, as `maprender.ts` is for the map: `src/ui/` and `src/main.ts` code against these, and `title3d.ts` makes the view.
 * The page's words (the splash's name, the title, start, exit) are DOM over this canvas; the view draws only the night sky, the moon and one lit building.
 */

import type { WebGLRenderer } from "three";
import type { MoonPercent } from "../core/moon";
import type { ModelSet } from "./models3d";

/** `splash`: the night sky alone. `title`: the same sky and camera (the moon holds its screen point), with the ground and one lit building shown. The modes differ only in what is shown. */
export type TitleMode = "splash" | "title";

export interface TitleViewOptions {
  /** The device pixel ratio (the view caps it at 2). */
  dpr: number;
  /** The page's query string (`perf=1` in a dev build logs the title's frame cost). */
  search: string;
  /** The models to load once the view is up (default: the page's shared tile load). A test passes its own so nothing is fetched. */
  load?: () => Promise<ModelSet>;
  /** The canvas's WebGL renderer (default: the page's one for that canvas, which every view on it shares). */
  gl?: WebGLRenderer;
  /** The player's saved night brightness (ticket 092, Q4); absent: `MOON_BRIGHTNESS.default`. The title has no gear, so there is no setter. */
  moon?: MoonPercent;
}

export interface TitleView {
  /** Splash to title only shows the ground and the building; the camera and the sky's turn are the same in both modes, so nothing moves (the page fades them in with the canvas). A mode set before the first `draw` takes effect at once. */
  setMode(mode: TitleMode): void;
  /** Draw one frame at page time `timeSeconds`. Allocates nothing. Draws the sky alone until the models are in. */
  draw(timeSeconds: number): void;
  /** True once the backdrop's models are in (or failed to load and the grey boxes stand in). The splash needs only the sky, so it never waits for this. */
  ready(): boolean;
  /** Match the canvas's CSS size. `draw` also does it when the size changed. */
  resize(): void;
  /** Free the scene, the sky and the city. The WebGL renderer stays (the canvas keeps it for good). */
  dispose(): void;
}

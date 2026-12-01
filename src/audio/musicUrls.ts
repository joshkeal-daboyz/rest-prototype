/** The five music files, as Vite's hashed URLs (ticket 095). Vite copies them into the build's assets/. */
import type { MusicTrackId } from "../core";
import ambientSpace from "./music/ambient-space.mp3?url";
import orbitJupiter from "./music/orbit-jupiter.mp3?url";
import orbitSaturn from "./music/orbit-saturn.mp3?url";
import orbitUranus from "./music/orbit-uranus.mp3?url";
import orbitNeptune from "./music/orbit-neptune.mp3?url";

export const MUSIC_URLS: Readonly<Record<MusicTrackId, string>> = {
  "ambient-space": ambientSpace,
  "orbit-jupiter": orbitJupiter,
  "orbit-saturn": orbitSaturn,
  "orbit-uranus": orbitUranus,
  "orbit-neptune": orbitNeptune,
};

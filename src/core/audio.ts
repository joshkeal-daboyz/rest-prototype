/** The sound's contract (ticket 019). Types only: src/audio implements SoundEngine, src/ui drives AudioControl. */
import type { EventBus } from "./events";
import type { FeedReadout, TimerReadout } from "./state";

/** One battery as the sound reads it. GridState.batteries values have this shape. */
export interface BatteryReadout {
  charge: number;
  capacity: number;
  released: boolean;
  charging: boolean;
}

/** What the audio reads each frame. src/grid's GridState satisfies it structurally: main.ts passes grid.state(). */
export interface SoundView {
  brownout: boolean;
  complete: boolean;
  feeds: ReadonlyMap<string, FeedReadout>;
  batteries: ReadonlyMap<string, BatteryReadout>;
  /** Line ids with a readable damaged cable (live sparking). Since ticket 094 the sound plays nothing for it; the city view shows the sparks. */
  sparking: ReadonlySet<string>;
  /** Per timed breaker (ticket 081 TB): `GridState.timers`. Optional so older views still type-check; absent reads as none. The count-in ticks only while `clock` runs. */
  timers?: ReadonlyMap<string, TimerReadout>;
  /** Seconds since the first move, null before it (`GridState.clock`). Optional, as `timers`. */
  clock?: number | null;
}

/** The hook the UI drives. */
export interface AudioControl {
  readonly muted: boolean;
  /** 0..1 */
  readonly volume: number;
  setMuted(muted: boolean): void;
  /** Clamped to 0..1; NaN leaves the volume unchanged. */
  setVolume(volume: number): void;
}

/** The audio module's surface (src/audio's createAudio() returns one). Every method is safe without audio. */
export interface SoundEngine extends AudioControl {
  /** Listen to one map's bus. Returns detach: unsubscribes and silences that map's sounds. */
  attach(bus: EventBus): () => void;
  /**
   * Each frame: the state behind the continuous sounds (hum, flicker, charge whine, beat; the spark crackle was removed in ticket 094).
   * `timeSeconds` is the frame time main.ts also passes to renderer.draw (ticket 032); the beat thump is
   * scheduled from BEAT (src/core/beat.ts) at that time, so it lands with the drawn pulses. Absent: no beat.
   */
  update(view: SoundView, dtSeconds: number, timeSeconds?: number): void;
  /**
   * The Relight: seconds from its start at which each lamp the puzzle names ignites (in order), and its total length.
   * `sceneryAt` (ticket 089): seconds at which each lit scenery building's hidden lamp ignites (081 S1; several buildings
   * may share one lamp, so one time per lamp), in order. Absent or empty: no scenery lights, the Relight as before 089.
   * The two lists together are every lamp the Relight lights; a lamp is in one list or the other, never both.
   */
  relight(igniteAt: readonly number[], durationSeconds: number, sceneryAt?: readonly number[]): void;
  /**
   * The background music (ticket 095, `MUSIC` and `MUSIC_TRACKS` in src/core/music.ts). `true` starts the playlist with a fade-in, as soon as the audio
   * is unlocked (the first pointerdown or keydown); before that it only remembers the wish. `false` fades it out and stops it. Calling it
   * again with the same value does nothing. `attach`'s detach never touches the music. Safe without audio, like every method.
   */
  setMusic(on: boolean): void;
  /**
   * A button, dropdown choice or checkbox on the page was pushed (ticket 097): one small dry tick (`playClick`'s voices, cue `ui:click`).
   * Plays as soon as a context exists, even mid-resume; before that, nothing. Safe without audio.
   */
  uiClick(): void;
  // No levelDone(): the win splash makes no sound of its own (ticket 034; Josh: "The light chimes are enough.").
}

/** Saved sound preferences (localStorage key `rest.audio`). Defaults: not muted, volume 0.5. */
export interface AudioPrefs {
  muted: boolean;
  /** 0..1 */
  volume: number;
}

export const AUDIO_PREFS_KEY = "rest.audio";
export const DEFAULT_AUDIO_PREFS: Readonly<AudioPrefs> = { muted: false, volume: 0.5 };

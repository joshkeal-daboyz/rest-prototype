/** The SoundEngine: gesture unlock, event subscriptions, and the glue between the pure core and the Player. */
import { DEFAULT_AUDIO_PREFS } from "../core";
import type { EventBus, EventName, MusicTrackId, Events, SoundEngine, SoundView } from "../core";
import { CueTracker, fullTickCue, relightCues, timerTickCue, uiClickCue } from "./cues";
import { BEAT } from "../core";
import { BeatScheduler, initialLayerState, layersFor } from "./layers";
import type { LayerState } from "./layers";
import { Mixer } from "./mixer";
import { MusicPlaylist } from "./music";
import { mulberry32 } from "./noise";
import { Player } from "./shell";
import type { AudioContextLike, Cue, MusicElementLike } from "./types";

export interface EngineOptions {
  /** Makes the AudioContext, once, at the first gesture. Absent: audio is unavailable and every method does nothing. */
  createContext?: (() => AudioContextLike) | undefined;
  /** Where the first pointerdown / keydown (and visibilitychange) are heard. */
  gestureTarget?: EventTarget | undefined;
  /** Opens one music file as an <audio>-like element (ticket 095). Absent, or no `musicUrls`: no music. */
  createElement?: ((url: string) => MusicElementLike) | undefined;
  /** The URL of each track in MUSIC_TRACKS. */
  musicUrls?: Readonly<Record<MusicTrackId, string>> | undefined;
  /** 0..1 numbers for the shuffle. Default: a fixed seed (createAudio seeds it from the clock). */
  random?: (() => number) | undefined;
}

const GESTURES = ["pointerdown", "keydown"] as const;
/** How far ahead (seconds) beats are scheduled each frame. Short, so a beat never outlives its power by more than a blink. */
const BEAT_HORIZON = 0.1;

const SUBSCRIBED: readonly EventName[] = [
  "switch:thrown",
  "breaker:thrown",
  "fuse:blown",
  "repair:completed",
  "grid:brownout",
  "battery:released",
  "battery:flat",
  "play:click",
];

export function createEngine(opts: EngineOptions = {}): SoundEngine {
  const warned = new Set<string>();
  const warn = (what: string, e: unknown): void => {
    if (warned.has(what)) return;
    warned.add(what);
    try {
      console.warn(`[audio] ${what}:`, e);
    } catch {
      /* no console */
    }
  };
  const guard = (what: string, fn: () => void): void => {
    try {
      fn();
    } catch (e) {
      warn(what, e);
    }
  };

  let muted = DEFAULT_AUDIO_PREFS.muted;
  let volume = DEFAULT_AUDIO_PREFS.volume;
  let ctx: AudioContextLike | null = null;
  let player: Player | null = null;
  let disabled = !opts.createContext;
  let musicWanted = false;
  let music: MusicPlaylist | null = null;
  const random = opts.random ?? mulberry32(0x6d75);
  const mixer = new Mixer();
  const tracker = new CueTracker();
  const beats = new BeatScheduler();
  let layerState: LayerState = initialLayerState();
  let lastView: SoundView | null = null;
  const detachers = new Set<() => void>();

  const ready = (): boolean => player !== null && ctx !== null && ctx.state === "running";

  const playAll = (cues: readonly Cue[], now: number): void => {
    if (!player) return;
    for (const c of cues) guard(c.name, () => player?.play(c, now));
  };

  const run = (cues: readonly Cue[]): void => {
    if (!ready() || !ctx) return;
    const now = ctx.currentTime;
    playAll(mixer.take(cues, now).play, now);
  };

  // ---- unlock ----
  const target = opts.gestureTarget;
  const onGesture = (): void => {
    disarm();
    guard("unlock", unlock);
  };
  const arm = (): void => {
    if (disabled || !target) return;
    for (const g of GESTURES) target.addEventListener(g, onGesture, { once: true, capture: true });
  };
  const disarm = (): void => {
    if (!target) return;
    for (const g of GESTURES) target.removeEventListener(g, onGesture, { capture: true });
  };
  const resume = (): void => {
    if (!ctx) return;
    const c = ctx;
    let p: Promise<void> | undefined;
    try {
      p = c.resume();
    } catch (e) {
      warn("resume", e);
      arm();
      return;
    }
    Promise.resolve(p).then(
      () => {
        if (c.state === "suspended") arm();
        else startMusic();
      },
      (e: unknown) => {
        warn("resume", e);
        arm();
      },
    );
  };
  const unlock = (): void => {
    if (disabled) return;
    if (ctx) {
      resume();
      return;
    }
    try {
      ctx = opts.createContext?.() ?? null;
    } catch (e) {
      warn("createContext", e);
      ctx = null;
    }
    if (!ctx) {
      disabled = true;
      return;
    }
    try {
      player = new Player(ctx, muted, volume);
    } catch (e) {
      warn("graph", e);
      disabled = true;
      player = null;
      return;
    }
    resume();
    if (lastView) applyLayers(lastView);
    const { createElement, musicUrls } = opts;
    if (createElement && musicUrls) {
      music = new MusicPlaylist({ ctx, dest: player.masterNode, urls: musicUrls, createElement, random, warn });
      startMusic();
    }
  };
  /** Starts the playlist when music is wanted and the context is running (a suspended one would play to nobody). Idempotent. */
  const startMusic = (): void => {
    if (musicWanted && music && ctx && ctx.state === "running") guard("music", () => music?.start());
  };
  arm();
  if (target) {
    target.addEventListener("visibilitychange", () => {
      const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
      if (!hidden && ctx && !disabled) guard("resume", resume);
    });
  }

  // ---- layers ----
  const applyLayers = (view: SoundView, timeSeconds?: number): void => {
    const l = layersFor(view, layerState);
    layerState = l.next;
    if (!ready() || !ctx || !player) return;
    const now = ctx.currentTime;
    player.setLayers(l, mixer.duckAt(now));
    if (l.fullTick) run([fullTickCue()]);
    if (l.timerTick) run([timerTickCue()]);
    else run([]); // lets a pending spark burst out
    // The beat: scheduled from the shared clock at the frame time main.ts also gave the renderer. No time, no beat.
    if (timeSeconds === undefined || !Number.isFinite(timeSeconds)) {
      beats.reset();
    } else {
      const due = beats.collect(BEAT, timeSeconds, BEAT_HORIZON, l.beatOn);
      if (due.length) player.beat(due.map((b) => now + (b - timeSeconds)));
    }
  };

  const silence = (): void => {
    mixer.reset();
    tracker.reset();
    beats.reset();
    layerState = initialLayerState();
    guard("silence", () => player?.stopAll());
  };

  const engine: SoundEngine = {
    get muted() {
      return muted;
    },
    get volume() {
      return volume;
    },
    setMuted(m: boolean) {
      muted = !!m;
      guard("setMuted", () => player?.setMaster(muted, volume));
    },
    setVolume(v: number) {
      if (typeof v !== "number" || Number.isNaN(v)) return;
      volume = Math.min(1, Math.max(0, v));
      guard("setVolume", () => player?.setMaster(muted, volume));
    },
    attach(bus: EventBus) {
      const offs: Array<() => void> = [];
      guard("attach", () => {
        for (const name of SUBSCRIBED) {
          offs.push(
            bus.on(name, ((payload: Events[EventName]) => {
              guard(name, () => {
                const cues = tracker.cues(name, payload as never, ctx?.currentTime ?? 0);
                run(cues);
              });
            }) as never),
          );
        }
      });
      let done = false;
      const detach = (): void => {
        if (done) return;
        done = true;
        detachers.delete(detach);
        for (const off of offs) guard("detach", off);
        silence();
      };
      detachers.add(detach);
      return detach;
    },
    update(view: SoundView, _dtSeconds?: number, timeSeconds?: number) {
      guard("update", () => {
        lastView = view;
        applyLayers(view, timeSeconds);
      });
    },
    setMusic(on: boolean) {
      musicWanted = !!on;
      guard("music", () => {
        if (musicWanted) {
          // Try at once, without a gesture: if the browser refuses, the first pointerdown / keydown starts it.
          if (!ctx && !disabled && opts.createElement && opts.musicUrls) unlock();
          startMusic();
        } else music?.stop();
      });
    },
    uiClick() {
      // Plays as soon as a context exists, even while resume() is still settling (not gated on "running").
      guard("ui:click", () => {
        if (!player || !ctx) return;
        const now = ctx.currentTime;
        playAll(mixer.take([uiClickCue()], now).play, now);
      });
    },
    relight(igniteAt: readonly number[], durationSeconds: number, sceneryAt?: readonly number[]) {
      guard("relight", () => run(relightCues(igniteAt, durationSeconds, sceneryAt)));
    },
  };
  return engine;
}

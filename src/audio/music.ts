/**
 * The background music playlist (ticket 095 S). Two pure functions decide the order and the crossfade; `MusicPlaylist` plays them
 * through <audio> elements (streamed, at most two open at a time) into one music gain that feeds the master, not the duck.
 */
import { MUSIC, MUSIC_TRACKS } from "../core";
import type { MusicTrackId } from "../core";
import { dbToGain } from "./recipes";
import type { AudioContextLike, GainNodeLike, MusicElementLike, NodeLike } from "./types";

/**
 * The next track: any available one but `last` (the first pick, `last` null, is any available one). Tracks in `failed` are left
 * out; with only one left it repeats. No track left: null. `rand` is a 0..1 number, injected.
 */
export function nextTrack(
  last: MusicTrackId | null,
  rand: number,
  failed: ReadonlySet<MusicTrackId> = new Set(),
  tracks: readonly MusicTrackId[] = MUSIC_TRACKS,
): MusicTrackId | null {
  const available = tracks.filter((t) => !failed.has(t));
  if (available.length === 0) return null;
  const others = available.filter((t) => t !== last);
  const pool = others.length > 0 ? others : available;
  const r = Number.isFinite(rand) ? Math.min(Math.max(rand, 0), 0.999999) : 0;
  return pool[Math.floor(r * pool.length)] ?? null;
}

/**
 * When the next track starts and how long the two overlap: it starts `crossfade` seconds before this one ends and the overlap is
 * exactly `crossfade` (halved at most for a track shorter than twice that, so it never starts before it begins).
 */
export function crossfadePlan(duration: number, crossfade: number = MUSIC.crossfade_s): { startAt: number; overlap: number } {
  const overlap = Math.max(0, Math.min(crossfade, duration / 2));
  return { startAt: duration - overlap, overlap };
}

interface Slot {
  id: MusicTrackId;
  el: MusicElementLike;
  src: NodeLike;
  gain: GainNodeLike;
  off: () => void;
  dead: boolean;
}

export interface PlaylistOptions {
  ctx: AudioContextLike;
  /** Where the music gain connects: the master. */
  dest: GainNodeLike;
  urls: Readonly<Record<MusicTrackId, string>>;
  createElement: (url: string) => MusicElementLike;
  random: () => number;
  warn: (what: string, e: unknown) => void;
}

export class MusicPlaylist {
  private musicGain: GainNodeLike | null = null;
  private current: Slot | null = null;
  private readonly fading = new Set<Slot>();
  private readonly failed = new Set<MusicTrackId>();
  private last: MusicTrackId | null = null;
  private running = false;
  /** A track whose play() the browser refused (autoplay): tried again, the same one, at the next start. */
  private retryId: MusicTrackId | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly o: PlaylistOptions) {}

  get playing(): boolean {
    return this.running;
  }

  /** Start with a fade-in from silence. Does nothing when already running. */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.releaseAll();
    const { ctx } = this.o;
    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.o.dest);
    }
    const g = this.musicGain.gain;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(dbToGain(MUSIC.gainDb), now + MUSIC.fadeIn_s);
    this.playFirst();
  }

  /** Fade out over `fadeOut_s`, then pause and release every open track. */
  stop(): void {
    if (!this.running) return;
    this.running = false;
    if (this.musicGain) {
      const g = this.musicGain.gain;
      const now = this.o.ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + MUSIC.fadeOut_s);
    }
    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      this.releaseAll();
    }, MUSIC.fadeOut_s * 1000 + 50);
  }

  private releaseAll(): void {
    if (this.stopTimer !== null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    for (const s of [this.current, ...this.fading]) if (s) this.dispose(s);
    this.current = null;
    this.fading.clear();
  }

  private dispose(s: Slot): void {
    s.dead = true;
    s.off();
    try {
      s.el.pause();
      s.el.removeAttribute?.("src");
      s.el.load?.();
    } catch {
      /* already gone */
    }
    try {
      s.src.disconnect();
      s.gain.disconnect();
    } catch {
      /* already gone */
    }
  }

  /** Open one track: element -> source -> its own gain -> the music gain. Null when it could not be opened (warned, marked failed). */
  private open(id: MusicTrackId, startGain: number): Slot | null {
    const { ctx, urls } = this.o;
    let el: MusicElementLike | null = null;
    try {
      el = this.o.createElement(urls[id]);
      el.preload = "auto";
      const src = ctx.createMediaElementSource(el);
      const gain = ctx.createGain();
      gain.gain.value = startGain;
      src.connect(gain);
      if (!this.musicGain) throw new Error("no music gain");
      gain.connect(this.musicGain);
      const slot: Slot = { id, el, src, gain, off: () => undefined, dead: false };
      const onTime = (): void => this.onTime(slot);
      const onEnded = (): void => this.onEnded(slot);
      const onError = (): void => this.fail(slot, new Error("could not load"));
      el.addEventListener("timeupdate", onTime);
      el.addEventListener("ended", onEnded);
      el.addEventListener("error", onError);
      const target = el;
      slot.off = () => {
        target.removeEventListener("timeupdate", onTime);
        target.removeEventListener("ended", onEnded);
        target.removeEventListener("error", onError);
      };
      const p = el.play();
      if (p && typeof (p as Promise<void>).then === "function") {
        (p as Promise<void>).then(undefined, (e: unknown) => this.refusedOrFail(slot, e));
      }
      return slot;
    } catch (e) {
      this.failed.add(id);
      this.o.warn(`music ${id}`, e);
      return null;
    }
  }

  private playFirst(): void {
    while (this.running) {
      const id = this.retryId ?? nextTrack(this.last, this.o.random(), this.failed);
      this.retryId = null;
      if (!id) return; // every track failed: silence
      const slot = this.open(id, 1);
      if (slot) {
        this.last = id;
        this.current = slot;
        return;
      }
    }
  }

  /** An autoplay refusal is not a failed track: nothing is warned or marked, and the next start tries it again. */
  private refusedOrFail(slot: Slot, e: unknown): void {
    if ((e as { name?: string } | null)?.name !== "NotAllowedError") return this.fail(slot, e);
    if (slot.dead) return;
    this.fading.delete(slot);
    this.dispose(slot);
    if (slot === this.current) {
      this.current = null;
      this.retryId = slot.id;
      this.running = false;
    }
  }

  private fail(slot: Slot, e: unknown): void {
    if (slot.dead) return;
    this.failed.add(slot.id);
    this.o.warn(`music ${slot.id}`, e);
    const wasCurrent = slot === this.current;
    this.fading.delete(slot);
    this.dispose(slot);
    if (wasCurrent) {
      this.current = null;
      if (this.running) this.playFirst();
    }
  }

  private onTime(slot: Slot): void {
    if (!this.running || slot !== this.current) return;
    const dur = slot.el.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const plan = crossfadePlan(dur);
    if (slot.el.currentTime < plan.startAt) return;
    // timeupdate is coarse, so the overlap is what is really left (at most the crossfade, at least a blink).
    const overlap = Math.min(plan.overlap, Math.max(0.05, dur - slot.el.currentTime));
    this.crossfadeTo(slot, overlap);
  }

  private crossfadeTo(old: Slot, overlap: number): void {
    const id = nextTrack(old.id, this.o.random(), this.failed);
    if (!id) return; // nothing else to play: this track ends, then silence
    const slot = this.open(id, 0);
    if (!slot) return this.crossfadeTo(old, overlap); // the failed one is now left out of the pick
    const now = this.o.ctx.currentTime;
    old.gain.gain.cancelScheduledValues(now);
    old.gain.gain.setValueAtTime(1, now);
    old.gain.gain.linearRampToValueAtTime(0, now + overlap);
    slot.gain.gain.setValueAtTime(0, now);
    slot.gain.gain.linearRampToValueAtTime(1, now + overlap);
    this.last = id;
    this.fading.add(old);
    this.current = slot;
  }

  private onEnded(slot: Slot): void {
    if (this.fading.delete(slot)) {
      this.dispose(slot);
      return;
    }
    if (slot !== this.current || !this.running) return;
    // Ended with no crossfade started (no duration was ever read): the next track simply follows.
    this.dispose(slot);
    this.current = null;
    this.playFirst();
  }
}

/** Pure: which sound for which event. No clock, no nodes. */
import { BLOW_TIMING } from "../core";
import type { BlownLamp, EventName, Events } from "../core";
import * as R from "./recipes";
import type { Cue } from "./types";

export function sparkCue(lamps: number): Cue {
  return { name: "blow:spark", at: BLOW_TIMING.sparkAt, voices: R.sparkBurst(lamps), group: "blow", part: "spark", lamps };
}

/** The renderer's rule: some target in `lamps` (or `[{ culprit, path }]` for an old payload) has a non-empty path. */
export function blowCues(p: Events["fuse:blown"]): Cue[] {
  const targets: readonly { path: readonly string[] }[] =
    p.lamps ?? [{ id: p.culprit, path: p.path } as unknown as BlownLamp];
  const hasPath = targets.some((t) => t.path.length > 0);
  if (!hasPath) {
    return [{ name: "blow:pop", at: 0, voices: R.popSound(), ducks: true, group: "blow", part: "pop" }];
  }
  return [
    { name: "blow:run", at: 0, voices: R.runSound(), group: "blow", part: "run" },
    { name: "blow:glow", at: BLOW_TIMING.run, voices: R.glowSound(), group: "blow", part: "glow" },
    sparkCue(Math.max(1, targets.length)),
    { name: "blow:pop", at: BLOW_TIMING.popAt, voices: R.popSound(), ducks: true, group: "blow", part: "pop" },
  ];
}

/** Chimes: ignitions within CHIME_MERGE of a chime's first ignition share it. Sorted ascending. */
export function chimeTimes(igniteAt: readonly number[]): number[] {
  const sorted = igniteAt.filter((t) => Number.isFinite(t) && t >= 0).sort((a, b) => a - b);
  const out: number[] = [];
  for (const t of sorted) {
    const last = out[out.length - 1];
    if (last === undefined || t - last > R.CHIME_MERGE + 1e-9) out.push(t);
  }
  return out;
}

/** The step of CHIME_SCALE for chime `i` of `n`: an even spread, first E4, last A5. */
export function chimeStep(i: number, n: number): number {
  return n <= 1 ? 0 : Math.round((i * (R.CHIME_SCALE.length - 1)) / (n - 1));
}

/**
 * One chime per group of lamps within CHIME_MERGE (numbered and scenery in one sorted line), the notes rising to A5,
 * a scenery-only group SCENERY_CHIME_DB softer, and a chime that starts over ringing ones turned down so the summed
 * peaks stay under CUE_CEILING_DB. The close lands at the last chime.
 */
export function relightCues(igniteAt: readonly number[], durationSeconds: number, sceneryAt: readonly number[] = []): Cue[] {
  const items = [...igniteAt.map((t) => ({ t, named: true })), ...sceneryAt.map((t) => ({ t, named: false }))]
    .filter((x) => Number.isFinite(x.t) && x.t >= 0)
    .sort((a, b) => a.t - b.t);
  const groups: { t: number; named: boolean }[] = [];
  for (const x of items) {
    const g = groups[groups.length - 1];
    if (g === undefined || x.t - g.t > R.CHIME_MERGE + 1e-9) groups.push({ t: x.t, named: x.named });
    else if (x.named) g.named = true;
  }
  const dur = Number.isFinite(durationSeconds) ? Math.max(0, durationSeconds) : 0;
  const last = groups[groups.length - 1]?.t ?? dur;
  const cues: Cue[] = [{ name: "relight:bed", at: 0, voices: R.relightBed(last, dur), ducks: true, group: "relight" }];
  const target = R.dbToGain(R.CUE_CEILING_DB) * 0.999;
  const sum = (vs: readonly { gainDb: number }[]): number => vs.reduce((a, v) => a + R.dbToGain(v.gainDb), 0);
  const steps = groups.map((_, i) => chimeStep(i, groups.length));
  const bases = groups.map((g) => (g.named ? 0 : R.SCENERY_CHIME_DB));
  const full = groups.map((_, i) => R.relightChime(steps[i] ?? 0, bases[i] ?? 0));
  // Every chime is lowered by the one cut that its tightest moment needs: at each chime's start, the chimes ringing
  // share a cut that brings their summed peaks to the ceiling, and a chime takes the smallest such cut over the starts
  // it rings through. So a crowded run is lowered together (none falls to silence) and a lone chime keeps its level.
  const cut = groups.map(() => 1);
  groups.forEach((g, i) => {
    const ring: number[] = [];
    for (let j = 0; j <= i; j++) if ((groups[j]?.t ?? 0) + (full[j]?.[0]?.duration ?? 0) > g.t + 1e-9) ring.push(j);
    const f = Math.min(1, target / ring.reduce((a, j) => a + sum(full[j] ?? []), 0));
    for (const j of ring) cut[j] = Math.min(cut[j] ?? 1, f);
  });
  groups.forEach((g, i) => {
    const k = cut[i] ?? 1;
    const voices = k < 1 ? R.relightChime(steps[i] ?? 0, (bases[i] ?? 0) + 20 * Math.log10(k)) : (full[i] ?? []);
    cues.push({ name: g.named ? `relight:chime:${i}` : `relight:chime:${i}:scenery`, at: g.t, voices, ducks: true, group: "relight" });
  });
  if (groups.length > 0) cues.push({ name: "relight:close", at: last, voices: R.relightClose(), ducks: true, group: "relight" });
  return cues;
}

export function batteryWhineKey(nodeId: string): string {
  return `battery:${nodeId}`;
}

/** Events whose sound needs no memory. Brownout needs the previous state: use CueTracker. */
export function cuesFor<K extends EventName>(name: K, payload: Events[K], _now = 0): Cue[] {
  void _now;
  switch (name) {
    case "breaker:thrown": {
      const p = payload as Events["breaker:thrown"];
      if (p.timer === true) return [{ name: "breaker:timer", at: 0, voices: R.timerClunk(p.closed) }];
      return [{ name: "breaker:thrown", at: 0, voices: R.breakerThrow(p.closed) }];
    }
    case "switch:thrown": {
      const p = payload as Events["switch:thrown"];
      const spring = p.spring === true;
      return [{ name: spring ? "switch:spring" : "switch:thrown", at: 0, voices: R.switchThrow(spring) }];
    }
    case "repair:completed": {
      const p = payload as Events["repair:completed"];
      const part = p.part;
      if (part !== "bulb" && part !== "fuse" && part !== "wire") return [];
      return [{ name: `repair:${part}`, at: 0, voices: R.repairSound(part) }];
    }
    case "battery:released": {
      const p = payload as Events["battery:released"];
      return [
        { name: "battery:released", at: 0, voices: R.batteryRelease() },
        { name: `battery:whine:${p.nodeId}`, at: 0.25, voices: [], hold: { key: batteryWhineKey(p.nodeId), voice: R.batteryWhine() } },
      ];
    }
    case "battery:flat": {
      const p = payload as Events["battery:flat"];
      const key = batteryWhineKey(p.nodeId);
      if (p.stopped) {
        return [{ name: "battery:flat:stopped", at: 0, voices: R.batteryCutOff(), stop: { key, fade: R.BATTERY_STOP_FADE } }];
      }
      return [
        { name: "battery:flat:ranout", at: 0, voices: [], stop: { key, fade: R.BATTERY_RUNOUT_FADE, freqTo: R.BATTERY_RUNOUT_HZ } },
      ];
    }
    case "play:click":
      return [{ name: "play:click", at: 0, voices: R.playClick() }];
    case "fuse:blown":
      return blowCues(payload as Events["fuse:blown"]);
    default:
      return [];
  }
}

export function sagCue(): Cue {
  return { name: "grid:sag", at: 0, voices: R.brownoutSag() };
}
export function recoveryCue(): Cue {
  return { name: "grid:recover", at: 0, voices: R.brownoutRecovery() };
}
export function fullTickCue(): Cue {
  return { name: "battery:full", at: 0, voices: R.fullTick() };
}
/** A page button was pushed (ticket 097): play:click's tick under its own cue name, so the mixer's rate limit is its own. */
export function uiClickCue(): Cue {
  return { name: "ui:click", at: 0, voices: R.playClick() };
}
export function timerTickCue(): Cue {
  return { name: "timer:tick", at: 0, voices: R.timerTick() };
}
/** cuesFor plus the one event that needs memory: the sag and recovery play only when `brownout` changes. */
export class CueTracker {
  private brownout = false;

  cues<K extends EventName>(name: K, payload: Events[K], now = 0): Cue[] {
    if (name === "grid:brownout") {
      const next = (payload as Events["grid:brownout"]).brownout;
      const was = this.brownout;
      this.brownout = next;
      if (next === was) return [];
      return [next ? sagCue() : recoveryCue()];
    }
    return cuesFor(name, payload, now);
  }

  reset(): void {
    this.brownout = false;
  }
}

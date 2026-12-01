import { describe, expect, it } from "vitest";
import type { BatteryReadout, FeedReadout, SoundView } from "../core";
import { BEAT } from "../core";
import { BeatScheduler, initialLayerState, layersFor } from "./layers";
import { HUM_DB, WHINE_HIGH_HZ, WHINE_LOW_HZ, dbToGain } from "./recipes";

const view = (o: Partial<{ feeds: [string, FeedReadout][]; batteries: [string, BatteryReadout][]; sparking: string[]; brownout: boolean }> = {}): SoundView => ({
  brownout: o.brownout ?? false,
  complete: false,
  feeds: new Map(o.feeds ?? []),
  batteries: new Map(o.batteries ?? []),
  sparking: new Set(o.sparking ?? []),
});
const feed = (load: number, capacity: number | null): FeedReadout => ({ load, capacity, over: capacity !== null && load > capacity });
const bat = (charge: number, charging = true, capacity = 4): BatteryReadout => ({ charge, capacity, released: false, charging });

describe("the timer count-in", () => {
  it("ticks once as whole seconds left reach 3, 2 and 1, and not before the first move or after the win", () => {
    const tv = (next: number, o: { clock?: number | null; complete?: boolean } = {}): SoundView => ({
      ...view(),
      complete: o.complete ?? false,
      clock: o.clock === undefined ? 5 : o.clock,
      timers: new Map([["t", { closed: true, next }]]),
    });
    let st = initialLayerState();
    const run = (v: SoundView): boolean => {
      const l = layersFor(v, st);
      st = l.next;
      return l.timerTick;
    };
    const seq = [5, 4.5, 3.5, 3.2, 2.9, 2.1, 1.5, 1.01, 0.9, 0.4].map((n) => run(tv(n)));
    expect(seq).toEqual([false, false, false, false, true, false, true, false, true, false]);
    st = initialLayerState();
    expect([4, 2.5, 1.5].map((n) => run(tv(n, { clock: null })))).toEqual([false, false, false]);
    st = initialLayerState();
    expect([4, 2.5, 1.5].map((n) => run(tv(n, { complete: true })))).toEqual([false, false, false]);
  });
});

describe("hum", () => {
  it("is silent when nothing is powered", () => {
    expect(layersFor(view({ feeds: [["a", feed(0, 6)], ["b", feed(0, null)]] }), initialLayerState()).hum).toBe(0);
    expect(layersFor(view(), initialLayerState()).hum).toBe(0);
  });

  it("is HUM_DB times sqrt of the highest load fraction, capped at 1", () => {
    const hum = (l: number) => layersFor(view({ feeds: [["a", feed(l, 4)], ["b", feed(1, 8)]] }), initialLayerState()).hum;
    expect(hum(4)).toBeCloseTo(dbToGain(HUM_DB), 9);
    expect(hum(1)).toBeCloseTo(dbToGain(HUM_DB) * Math.sqrt(0.25), 9);
    expect(hum(40)).toBeCloseTo(dbToGain(HUM_DB), 9);
    expect(hum(3)).toBeGreaterThan(hum(2));
  });

  it("a feed with no limit counts as 0.5 while it carries load", () => {
    const h = layersFor(view({ feeds: [["a", feed(3, null)]] }), initialLayerState()).hum;
    expect(h).toBeCloseTo(dbToGain(HUM_DB) * Math.sqrt(0.5), 9);
  });
});

describe("flicker", () => {
  it("is above 0 exactly while the view is browned out", () => {
    expect(layersFor(view({ brownout: true }), initialLayerState()).flicker).toBeGreaterThan(0);
    expect(layersFor(view({ brownout: false }), initialLayerState()).flicker).toBe(0);
  });
});

describe("charge whine", () => {
  it("is on while any battery charges, and its pitch rises with charge / capacity", () => {
    const at = (c: number) => layersFor(view({ batteries: [["b", bat(c)]] }), initialLayerState());
    expect(at(0).whineOn).toBe(true);
    expect(at(0).whineHz).toBe(WHINE_LOW_HZ);
    expect(at(2).whineHz).toBeCloseTo((WHINE_LOW_HZ + WHINE_HIGH_HZ) / 2, 9);
    expect(at(3).whineHz).toBeGreaterThan(at(2).whineHz);
    expect(at(4).whineHz).toBe(WHINE_HIGH_HZ);
    expect(at(1).whine).toBeCloseTo(dbToGain(-34), 9);
  });

  it("is off when no battery charges", () => {
    const l = layersFor(view({ batteries: [["b", bat(2, false)]] }), initialLayerState());
    expect(l.whineOn).toBe(false);
    expect(l.whine).toBe(0);
  });

  it("follows the highest ratio among charging batteries only", () => {
    const l = layersFor(view({ batteries: [["a", bat(1)], ["b", bat(4, false)]] }), initialLayerState());
    expect(l.whineHz).toBeCloseTo(WHINE_LOW_HZ + (WHINE_HIGH_HZ - WHINE_LOW_HZ) * 0.25, 9);
  });

  it("the full tick fires on one frame only, and again after dropping below and refilling", () => {
    let s = initialLayerState();
    const frame = (c: number) => {
      const l = layersFor(view({ batteries: [["b", bat(c)]] }), s);
      s = l.next;
      return l.fullTick;
    };
    expect([frame(1), frame(3), frame(4), frame(4), frame(4)]).toEqual([false, false, true, false, false]);
    expect([frame(0), frame(4)]).toEqual([false, true]);
  });

  it("a battery already full on the first frame does not tick", () => {
    expect(layersFor(view({ batteries: [["b", bat(4)]] }), initialLayerState()).fullTick).toBe(false);
  });
});

describe("BeatScheduler after a time gap (ticket 033)", () => {
  it("a 600 s gap gives at most 1 beat and none in the past", () => {
    const b = new BeatScheduler();
    b.collect(BEAT, 0, 0.1, true);
    const out = b.collect(BEAT, 600, 0.1, true);
    expect(out.length).toBeLessThanOrEqual(1);
    for (const t of out) expect(t).toBeGreaterThanOrEqual(600);
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { MUSIC, MUSIC_TRACKS } from "../core";
import { FakeContext, FakeElement, asContext } from "./fakeContext";
import type { FakeNode } from "./fakeContext";
import { createEngine } from "./engine";
import { crossfadePlan, nextTrack } from "./music";
import { mulberry32 } from "./noise";
import { dbToGain } from "./recipes";

const urls = Object.fromEntries(MUSIC_TRACKS.map((t) => [t, `/${t}.mp3`])) as Record<(typeof MUSIC_TRACKS)[number], string>;
const flush = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
};

function setup() {
  const fake = new FakeContext();
  const target = new EventTarget();
  const els: FakeElement[] = [];
  const audio = createEngine({
    createContext: () => asContext(fake),
    gestureTarget: target,
    createElement: (url) => {
      const e = new FakeElement(url);
      els.push(e);
      return e;
    },
    musicUrls: urls,
    random: mulberry32(7),
  });
  const unlock = async () => {
    target.dispatchEvent(new Event("pointerdown"));
    await flush();
  };
  const sources = () => fake.all("mediaelementsource");
  /** The music gain: the one gain that a track's own gain feeds, and that feeds the master. */
  const masterOf = (): FakeNode => fake.all("gain").find((g) => g.connections.some((c) => c.kind === "compressor")) as FakeNode;
  return { fake, target, els, audio, unlock, sources, masterOf };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("music playlist", () => {
  it("the shuffle never repeats a track, reaches all five, and consecutive tracks overlap by exactly the crossfade", () => {
    const rnd = mulberry32(1);
    let last = nextTrack(null, rnd());
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const n = nextTrack(last, rnd());
      expect(n).not.toBe(last);
      seen.add(n as string);
      last = n;
    }
    expect(seen.size).toBe(MUSIC_TRACKS.length);
    // A failed track is left out; with one left it repeats; with none, null.
    expect(nextTrack("orbit-saturn", 0.5, new Set(MUSIC_TRACKS.filter((t) => t !== "orbit-saturn")))).toBe("orbit-saturn");
    expect(nextTrack(null, 0.5, new Set(MUSIC_TRACKS))).toBeNull();
    const plan = crossfadePlan(353);
    expect(plan.overlap).toBe(MUSIC.crossfade_s);
    expect(plan.startAt).toBe(353 - MUSIC.crossfade_s);
  });

  it("setMusic(true) starts at once with no gesture when the context runs: one source feeds the music gain into the master, fading in; a second call adds nothing", async () => {
    const s = setup();
    s.fake.state = "running";
    s.audio.setMusic(true);
    await flush();
    expect(s.els.length).toBe(1);
    expect(s.els[0]?.plays).toBe(1);
    expect(s.sources().length).toBe(1);
    const track = s.sources()[0]?.connections[0] as FakeNode;
    const musicGain = track.connections[0] as FakeNode;
    expect(musicGain.connections).toContain(s.masterOf());
    expect(musicGain.params.gain?.calls).toContainEqual({ op: "linearRamp", args: [dbToGain(MUSIC.gainDb), 10 + MUSIC.fadeIn_s] });
    s.audio.setMusic(true);
    expect(s.els.length).toBe(1);
    // Near the end the next track starts, the two overlapping by the crossfade.
    const first = s.els[0] as FakeElement;
    first.duration = 100;
    first.currentTime = 100 - MUSIC.crossfade_s;
    first.fire("timeupdate");
    expect(s.els.length).toBe(2);
    const second = s.sources()[1]?.connections[0] as FakeNode;
    expect(track.params.gain?.calls).toContainEqual({ op: "linearRamp", args: [0, 10 + MUSIC.crossfade_s] });
    expect(second.params.gain?.calls).toContainEqual({ op: "linearRamp", args: [1, 10 + MUSIC.crossfade_s] });
    expect((s.els[1] as FakeElement).url).not.toBe(first.url);
  });

  it("an autoplay refusal is not a failure: no warning, nothing sounds, and the first gesture plays the same track", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const s = setup();
    s.fake.state = "running";
    const refusal = new Error("play() blocked");
    refusal.name = "NotAllowedError";
    vi.spyOn(FakeElement.prototype, "play").mockImplementationOnce(function (this: FakeElement) {
      this.plays++;
      return Promise.reject(refusal);
    });
    s.audio.setMusic(true);
    await flush();
    expect(warn).not.toHaveBeenCalled();
    expect(s.els.length).toBe(1);
    expect(s.els[0]?.pauses).toBe(1); // released
    await s.unlock();
    expect(s.els.length).toBe(2);
    expect((s.els[1] as FakeElement).url).toBe((s.els[0] as FakeElement).url);
    expect((s.els[1] as FakeElement).plays).toBe(1);
    expect(warn).not.toHaveBeenCalled();
  });

  it("setMusic(false) fades out, then pauses and releases every track; setMusic(true) starts again with the fade-in", async () => {
    vi.useFakeTimers();
    const s = setup();
    await s.unlock();
    s.audio.setMusic(true);
    const musicGain = (s.sources()[0]?.connections[0] as FakeNode).connections[0] as FakeNode;
    s.audio.setMusic(false);
    expect(musicGain.params.gain?.calls).toContainEqual({ op: "linearRamp", args: [0, 10 + MUSIC.fadeOut_s] });
    expect((s.els[0] as FakeElement).pauses).toBe(0);
    vi.advanceTimersByTime(MUSIC.fadeOut_s * 1000 + 100);
    expect((s.els[0] as FakeElement).pauses).toBe(1);
    expect(s.sources()[0]?.disconnected).toBe(true);
    s.audio.setMusic(true);
    expect(s.els.length).toBe(2);
    const ramps = musicGain.params.gain?.calls.filter((c) => c.op === "linearRamp") ?? [];
    expect(ramps[ramps.length - 1]?.args[0]).toBe(dbToGain(MUSIC.gainDb));
  });

  it("a track that errors is skipped with one warning and the next plays; all five failing is silence, not a throw", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const s = setup();
    s.audio.setMusic(true);
    await s.unlock();
    const first = s.els[0] as FakeElement;
    first.fire("error");
    first.fire("error");
    expect(s.els.length).toBe(2);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain(first.url.replace("/", "").replace(".mp3", ""));
    for (let i = 0; i < 5; i++) (s.els[s.els.length - 1] as FakeElement).fire("error");
    expect(() => s.audio.setMusic(true)).not.toThrow();
    expect(s.els.length).toBe(5);
    expect(warn).toHaveBeenCalledTimes(5);
  });
});

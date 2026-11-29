import { describe, expect, it } from "vitest";
import { Group, Mesh, Scene } from "three";
import { chooseQuality, createTimingRing, freezeStatic, medianOf, pushTiming, qualityFromAddress, reachVisible } from "./quality";

const UHD615 = "ANGLE (Intel, Intel(R) UHD Graphics 615 (0x0000591E) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const LAPTOP_GO = "ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const IRIS = "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const MALI = "ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)";
const RTX = "ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 (0x00002206) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const sig = (o: Partial<Parameters<typeof chooseQuality>[0]>) => ({ address: null, saved: null, renderer: null, deviceMemoryGb: null, ...o });

describe("quality tier", () => {
  it("chooses address, then saved, then gpu, then memory, else high", () => {
    const pick = (o: Parameters<typeof sig>[0]) => { const c = chooseQuality(sig(o)); return `${c.tier}/${c.reason}`; };
    expect(pick({ address: "low", saved: "high", renderer: RTX })).toBe("low/address");
    expect(pick({ address: "lowest", saved: "high" })).toBe("lowest/address");
    for (const r of [MALI, "ANGLE (Qualcomm, Adreno (TM) 650, OpenGL ES 3.2)", "PowerVR Rogue GE8320", "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)"]) expect(pick({ renderer: r })).toBe("lowest/gpu");
    expect(pick({ saved: "low", renderer: RTX })).toBe("low/saved");
    expect(pick({ renderer: UHD615 })).toBe("low/gpu");
    expect(pick({ renderer: LAPTOP_GO })).toBe("low/gpu");
    expect(pick({ renderer: IRIS })).toBe("high/default");
    expect(pick({ renderer: RTX })).toBe("high/default");
    expect(pick({ deviceMemoryGb: 4 })).toBe("low/memory");
    expect(pick({ deviceMemoryGb: 8 })).toBe("high/default");
  });

  it("reads the address switch by exact value only", () => {
    expect(qualityFromAddress("?quality=low")).toBe("low");
    expect(qualityFromAddress("?quality=lowest")).toBe("lowest");
    expect(qualityFromAddress("?puzzle=s06&quality=high")).toBe("high");
    expect(qualityFromAddress("?quality=LOW")).toBeNull();
    expect(qualityFromAddress("?quality=")).toBeNull();
    expect(qualityFromAddress("")).toBeNull();
  });
});

describe("reach and frozen matrices (084 F2b)", () => {
  it("draws a chunk within reach, or the puzzle's, and nothing is hidden at an infinite reach", () => {
    const at = (x: number, z: number) => ({ object: { visible: false }, x, z, r: 10 });
    const near = at(20, 0);
    const far = at(500, 0);
    const farKept = at(500, 500);
    const farOut = at(-500, 0);
    const all = [near, far, farKept, farOut];
    reachVisible(all, { x: 0, z: 0 }, 120, { minX: 480, maxX: 520, minY: 480, maxY: 520 });
    expect(all.map((c) => c.object.visible)).toEqual([true, false, true, false]);
    reachVisible(all, { x: 0, z: 0 }, Infinity, null);
    expect(all.every((c) => c.object.visible)).toBe(true);
  });

  it("freezes a built subtree where it stands, and keeps it still when the group moves", () => {
    const scene = new Scene();
    const group = new Group();
    const mesh = new Mesh();
    const child = new Mesh();
    mesh.position.set(5, 0, 0);
    child.position.set(0, 3, 0);
    mesh.add(child);
    group.add(mesh);
    scene.add(group);
    freezeStatic(group);
    expect([group, mesh, child].map((o) => o.matrixAutoUpdate)).toEqual([false, false, false]);
    expect(group.matrixWorldAutoUpdate).toBe(false);
    expect(child.matrixWorld.elements.slice(12, 15)).toEqual([5, 3, 0]);
    group.position.set(100, 0, 0);
    scene.updateMatrixWorld();
    expect(child.matrixWorld.elements.slice(12, 15)).toEqual([5, 3, 0]);
  });
});

describe("timing ring (090 D1)", () => {
  it("is null before 60 timings, then the median of the last 60, wrapping", () => {
    const ring = createTimingRing();
    for (let i = 1; i <= 59; i++) pushTiming(ring, i);
    expect(medianOf(ring)).toBeNull();
    pushTiming(ring, 60);
    expect(medianOf(ring)).toBe(31);
    for (let i = 0; i < 60; i++) pushTiming(ring, 5);
    expect(medianOf(ring)).toBe(5);
  });
});

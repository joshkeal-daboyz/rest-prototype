import { describe, expect, it } from "vitest";
import { chooseQuality, qualityFromAddress } from "./quality";

const UHD615 = "ANGLE (Intel, Intel(R) UHD Graphics 615 (0x0000591E) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const LAPTOP_GO = "ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const IRIS = "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const RTX = "ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 (0x00002206) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const sig = (o: Partial<Parameters<typeof chooseQuality>[0]>) => ({ address: null, saved: null, renderer: null, deviceMemoryGb: null, ...o });

describe("quality tier", () => {
  it("chooses address, then saved, then gpu, then memory, else high", () => {
    const pick = (o: Parameters<typeof sig>[0]) => { const c = chooseQuality(sig(o)); return `${c.tier}/${c.reason}`; };
    expect(pick({ address: "low", saved: "high", renderer: RTX })).toBe("low/address");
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
    expect(qualityFromAddress("?puzzle=s06&quality=high")).toBe("high");
    expect(qualityFromAddress("?quality=LOW")).toBeNull();
    expect(qualityFromAddress("?quality=")).toBeNull();
    expect(qualityFromAddress("")).toBeNull();
  });
});

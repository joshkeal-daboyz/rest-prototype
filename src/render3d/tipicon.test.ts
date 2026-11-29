import { describe, expect, it } from "vitest";
import { TIP_ICONS } from "../core/onboarding";
import { drawNodeGlyph, drawOverlayLabel, type GlyphContext } from "./glyphs";
import { drawTipIcon, tipGlyphSize, tipIconSpec } from "./tipicon";

interface Rec {
  ctx: GlyphContext;
  log: string[];
  /** Painted points and extents, in the square's own px (translate and scale tracked). */
  marks: { x0: number; y0: number; x1: number; y1: number }[];
  texts: string[];
}

/** A fake context that logs every call and tracks translate and scale, so what is painted can be placed in the square. */
function recorder(): Rec {
  const log: string[] = [];
  const marks: Rec["marks"] = [];
  const texts: string[] = [];
  const store: Record<string, unknown> = { textAlign: "left" };
  let m = { sx: 1, sy: 1, tx: 0, ty: 0 };
  const stack: (typeof m)[] = [];
  const mark = (x: number, y: number, w = 0, h = 0) => marks.push({ x0: m.tx + m.sx * x, y0: m.ty + m.sy * y, x1: m.tx + m.sx * (x + w), y1: m.ty + m.sy * (y + h) });
  const calls: Record<string, (...a: number[]) => unknown> = {
    save: () => stack.push({ ...m }),
    restore: () => void (m = stack.pop()!),
    translate: (x, y) => void ((m.tx += m.sx * x), (m.ty += m.sy * y)),
    scale: (x, y) => void ((m.sx *= x), (m.sy *= y)),
    moveTo: (x, y) => mark(x, y),
    lineTo: (x, y) => mark(x, y),
    arc: (x, y, r) => void (mark(x - r, y - r), mark(x + r, y + r)),
    fillRect: (x, y, w, h) => mark(x, y, w, h),
    strokeRect: (x, y, w, h) => mark(x, y, w, h),
    measureText: (() => ({ width: 36 })) as never,
  };
  const ctx = new Proxy(store, {
    get: (t, p: string) =>
      p in calls
        ? (...a: number[]) => {
            log.push(`${p}(${a.join(",")})`);
            return calls[p]!(...a);
          }
        : p in t
          ? t[p]
          : (...a: unknown[]) => {
              log.push(`${p}(${a.join(",")})`);
              if (p === "fillText" || p === "strokeText") {
                texts.push(String(a[0]));
                mark(a[1] as number, a[2] as number, 0, 0);
              }
            },
    set: (t, p: string, v) => ((t[p] = v), true),
  });
  return { ctx: ctx as unknown as GlyphContext, log, marks, texts };
}

describe("drawTipIcon (084 TI2)", () => {
  it("every tip kind draws, inside its square; the numbers read 2 of 3 and +2", () => {
    for (const kind of TIP_ICONS) {
      const r = recorder();
      drawTipIcon(r.ctx, kind, 30);
      expect(r.log.some((s) => /^(stroke|fill|fillRect|strokeRect|fillText|strokeText)\(/.test(s)), kind).toBe(true);
      expect(r.marks.length, kind).toBeGreaterThan(0);
      for (const b of r.marks) {
        expect(Math.min(b.x0, b.x1), kind).toBeGreaterThanOrEqual(-0.5);
        expect(Math.min(b.y0, b.y1), kind).toBeGreaterThanOrEqual(-0.5);
        expect(Math.max(b.x0, b.x1), kind).toBeLessThanOrEqual(30.5);
        expect(Math.max(b.y0, b.y1), kind).toBeLessThanOrEqual(30.5);
      }
    }
    const a = recorder();
    drawTipIcon(a.ctx, "feed-load", 30);
    expect(a.texts).toContain("2 of 3");
    const b = recorder();
    drawTipIcon(b.ctx, "load-delta", 30);
    expect(b.texts).toContain("+2");
  });

  it("is the overlay's own drawing: a node is drawNodeGlyph with its spec at the centre, a number is drawOverlayLabel", () => {
    const tip = recorder();
    drawTipIcon(tip.ctx, "breaker", 30);
    const own = recorder();
    drawNodeGlyph(own.ctx, tipIconSpec("breaker")!, 15, 15, tipGlyphSize("breaker", 30));
    expect(tip.log).toEqual(own.log);
    expect(tipIconSpec("breaker")).toMatchObject({ type: "breaker", closed: false, live: true });

    const label = recorder();
    drawTipIcon(label.ctx, "feed-load", 30);
    const direct = recorder();
    drawOverlayLabel(direct.ctx, "2 of 3", -18, 0, false);
    const from = label.log.indexOf(direct.log[0]!);
    expect(label.log.slice(from, from + direct.log.length)).toEqual(direct.log);
  });
});

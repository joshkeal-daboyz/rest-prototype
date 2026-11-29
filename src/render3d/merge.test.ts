/**
 * Ticket 090 G1a: building pieces merged per chunk and material. One case on a typed fixture, no GLB, no WebGL.
 */
import { BoxGeometry, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { mergeInstances, mergesStatic } from "./merge";

describe("the merged building draw (090 G1a)", () => {
  it("bakes opaque instances into one mesh per chunk and material at their world places, keeps a transparent key as an instancer, and merges in every tier but high", () => {
    expect([mergesStatic("high"), mergesStatic("low")]).toEqual([false, true]);
    const opaque = new MeshStandardMaterial();
    const glass = new MeshStandardMaterial({ transparent: true });
    const small = new BoxGeometry(1, 1, 1);
    small.clearGroups();
    const tall = new BoxGeometry(1, 2, 1);
    tall.clearGroups();
    const multi = new BoxGeometry(1, 1, 1);
    const other = new MeshStandardMaterial();
    const at = (x: number): Matrix4 => new Matrix4().makeTranslation(x, 0, 0);
    const out = mergeInstances(
      [
        { chunk: "0,0", geometry: small, material: opaque, matrices: [at(10), at(20)] },
        { chunk: "1,0", geometry: tall, material: opaque, matrices: [at(100)] },
        { chunk: "0,0", geometry: small, material: glass, matrices: [at(30)] },
        { chunk: "2,0", geometry: multi, material: [opaque, other, other, other, other, other], matrices: [at(200)] },
      ],
      "windowLevel",
    );
    expect(out.meshes).toHaveLength(4);
    expect(out.kept).toEqual([2]);
    const verts = (m: (typeof out.meshes)[number]): number => m.geometry.getAttribute("position").count;
    expect(out.meshes.map(verts).sort((a, b) => a - b)).toEqual([4, 20, tall.getAttribute("position").count, 2 * small.getAttribute("position").count]);
    // A box with six materials is split by group: one face in the first material, five in the second, and every face keeps its triangles.
    expect([out.ranges[3]![0]!.length, new Set(out.ranges[3]![0]!.map((x) => x.mesh)).size]).toEqual([6, 2]);
    expect(out.meshes.reduce((n, m) => n + m.geometry.index!.count, 0)).toBe(3 * 36 + 36);
    expect(out.meshes.every((m) => m.userData["reachChunk"] === true && m.geometry.getAttribute("windowLevel").count === verts(m))).toBe(true);
    // The second instance of the first input starts after the first and sits at x = 20 (its box spans 19.5 to 20.5).
    const r = out.ranges[0]![1]![0]!;
    expect(r.first).toBe(small.getAttribute("position").count);
    const p = new Vector3().fromBufferAttribute(r.mesh.geometry.getAttribute("position"), r.first);
    expect(Math.abs(p.x - 20)).toBeCloseTo(0.5, 6);
    expect(out.ranges[2]).toEqual([]);
  });
});

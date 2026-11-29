/**
 * Ticket 090 G1a (re-cut): materials the same in effect are one, and building parts draw as one BatchedMesh per shared material. Two cases on typed fixtures, no GLB, no WebGL.
 */
import { BoxGeometry, Matrix4, MeshStandardMaterial, Texture } from "three";
import { describe, expect, it } from "vitest";
import { batchesStatic, buildBatches, materialKey, mergesStatic } from "./merge";

const atlas = (name: string, size = 1024): Texture => {
  const t = new Texture({ width: size, height: size } as unknown as HTMLImageElement);
  t.name = name;
  return t;
};

describe("the batched building draw (090 G1a)", () => {
  it("keys materials by what they draw: the same colour, flags and a same-named, same-sized atlas are one; a different colour, emissive, transparency or atlas name are not; an unnamed atlas keys by uuid", () => {
    const make = (over: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}, tex: Texture = atlas("PolygonCity_Texture")): MeshStandardMaterial => new MeshStandardMaterial({ map: tex, color: 0xffffff, ...over });
    const base = materialKey(make());
    expect(materialKey(make())).toBe(base);
    for (const other of [make({ color: 0xff0000 }), make({ emissive: 0x112233 }), make({ transparent: true }), make({}, atlas("PolygonCity_Texture_01_A")), make({}, atlas("PolygonCity_Texture", 512))]) expect(materialKey(other)).not.toBe(base);
    const a = make({}, atlas(""));
    expect(materialKey(a)).toBe(`u:${a.uuid}`);
    expect(materialKey(make({}, atlas("")))).not.toBe(materialKey(a));
  });

  it("batches opaque parts into one BatchedMesh holding each shape once, places each instance by its matrix, hides a chunk's instances alone, keeps a transparent key an instancer, and batches only with the tier and multi-draw", () => {
    expect([mergesStatic("high"), mergesStatic("low"), mergesStatic("lowest")]).toEqual([false, true, true]);
    expect([batchesStatic("low", true), batchesStatic("low", false), batchesStatic("high", true)]).toEqual([true, false, false]);
    const opaque = new MeshStandardMaterial();
    const glass = new MeshStandardMaterial({ transparent: true });
    const small = new BoxGeometry(1, 1, 1);
    const tall = new BoxGeometry(1, 2, 1);
    small.clearGroups();
    tall.clearGroups();
    const at = (x: number): Matrix4 => new Matrix4().makeTranslation(x, 0, 0);
    const out = buildBatches(
      [
        { chunk: "0,0", geometry: small, material: opaque, matrices: [at(10), at(20)] },
        { chunk: "1,0", geometry: small, material: opaque, matrices: [at(100)] },
        { chunk: "0,0", geometry: tall, material: opaque, matrices: [at(30)] },
        { chunk: "0,0", geometry: small, material: glass, matrices: [at(40)] },
      ],
      (m) => m,
    );
    expect(out.kept).toEqual([3]);
    expect(out.batches).toHaveLength(1);
    const mesh = out.batches[0]!.mesh;
    expect(mesh.geometry.getAttribute("position").count).toBe(small.getAttribute("position").count + tall.getAttribute("position").count);
    expect(out.stats).toMatchObject({ batches: 1, distinctGeometries: 2, instances: 4, kept: 1 });
    expect(mesh.sortObjects).toBe(false);
    const want = [10, 20, 100, 30];
    const m = new Matrix4();
    [0, 1, 2, 3].forEach((n) => {
      const placed = out.at[n < 2 ? 0 : n === 2 ? 1 : 2]![n < 2 ? n : 0]![0]!;
      mesh.getMatrixAt(placed.index, m);
      expect(m.elements[12]).toBe(want[n]);
    });
    // One reach entry per input at main's grain (the transparent one has its own instancer), each hiding and showing only its own instances, its sphere the union of the shape's sphere under each placement.
    expect(out.reach).toHaveLength(3);
    const first = out.reach.find((r) => r.x < 20 && r.x > 10)!;
    const ids = out.at[0]!.map((p) => p[0]!.index);
    first.object.visible = false;
    expect(ids.map((id) => mesh.getVisibleAt(id))).toEqual([false, false]);
    expect([1, 2].map((k) => mesh.getVisibleAt(out.at[k]![0]![0]!.index))).toEqual([true, true]);
    first.object.visible = true;
    expect(ids.map((id) => mesh.getVisibleAt(id))).toEqual([true, true]);
    expect(first.r).toBeCloseTo(5 + small.boundingSphere!.radius, 6);
  });
});

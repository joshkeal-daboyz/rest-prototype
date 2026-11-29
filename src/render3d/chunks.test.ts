/**
 * Ticket 084 F2a: the other instancers cull in chunks. One case on a typed fixture, no GLB, no WebGL.
 */
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Sphere, type InstancedMesh, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { WORLD_PER_METRE as S } from "./models";
import { dressGroup, type DressPlacement } from "./models3d";
import { circuitGroup, type CircuitDraws } from "./circuitdraw";

const KEY = "pack:here" as const;
const stub = (): Object3D => {
  const g = new Group();
  g.add(new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial()));
  return g;
};
const apart = (a: Sphere, b: Sphere): boolean => a.center.distanceTo(b.center) > a.radius + b.radius;

describe("chunked instancers (084 F2a)", () => {
  it("splits one key placed in two chunks into two instancers with disjoint spheres at a cap of 1, holds every instance, and draws the key; without chunk_m it is one", () => {
    const at = (x: number): DressPlacement => ({ frame: { x: 0, z: 0, yaw: 0 }, piece: { key: KEY, slot: "wall", x, y: 0, z: 5, yaw: 0, column: 0, w: 1, h: 1, d: 1 } });
    const placements = [at(10), at(12), at(130)];
    const roots = new Map([[KEY, stub()]]);
    const split = dressGroup(placements, roots, 1, 60);
    const meshes = split.group.children as InstancedMesh[];
    expect(meshes.map((m) => m.count).sort()).toEqual([1, 2]);
    expect(split.calls).toBe(2);
    expect(apart(meshes[0]!.boundingSphere!, meshes[1]!.boundingSphere!)).toBe(true);
    split.dispose();
    const whole = dressGroup(placements, roots, 1);
    expect((whole.group.children as InstancedMesh[]).map((m) => m.count)).toEqual([3]);
    whole.dispose();
    // The circuit splits the same way, by the piece's place in world units.
    const piece = (id: string, x: number) => ({ id, role: "component" as const, key: KEY, component: "relay" as const, position: { x: x * S, y: 0, z: 0 }, yaw: 0, scale: S });
    const draws: CircuitDraws = { removed: [], pieces: [piece("a", 10), piece("b", 130)], arms: [], wires: [] };
    const drawn = circuitGroup(draws, roots, 60);
    expect(drawn.group.children.map((c) => (c as InstancedMesh).count)).toEqual([1, 1]);
    expect(drawn.perKey.get(KEY)).toBe(2);
    drawn.dispose();
  });
});

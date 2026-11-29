/**
 * Ticket 090 G1a: the building pieces of a chunk drawn as one mesh per material, so hundreds of instancer calls become a few dozen.
 * `mergesStatic` is the on-switch (a function of the tier, so a new tier needs no edit here); `mergeInstances` bakes instances into indexed geometry.
 * No DOM; Three types only.
 */
import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, Mesh, Vector3, type Material } from "three";
import type { QualityTier } from "../core";

/** Every tier but `"high"` merges (Josh, 090: "Fast and Fastest"; Sharp keeps its instancers). */
export function mergesStatic(tier: QualityTier): boolean {
  return tier !== "high";
}

/** One instancer's worth: a geometry and material placed at each of `matrices` (world), in a chunk. */
export interface MergeInput {
  readonly chunk: string;
  readonly geometry: BufferGeometry;
  readonly material: Material | Material[];
  readonly matrices: readonly Matrix4[];
}

/** Where one instance went: the merged mesh and the first of its vertices, and how many it has. */
export interface MergeRange {
  readonly mesh: Mesh;
  readonly first: number;
  readonly count: number;
}

export interface Merged {
  readonly meshes: Mesh[];
  /** By input, then by matrix; empty for an input that was kept as an instancer. */
  readonly ranges: MergeRange[][];
  /** The inputs not merged (a transparent or multi-material one), by index. */
  readonly kept: number[];
}

/** Only a single, opaque material with no groups is merged: blending order and group draws stay as the instancers had them. */
export function mergeable(input: Pick<MergeInput, "geometry" | "material">): boolean {
  const m = input.material;
  return !Array.isArray(m) && !m.transparent && input.geometry.groups.length === 0 && input.geometry.getAttribute("position") !== undefined;
}

const SKIP = new Set(["windowLevel"]);

/**
 * Merge the mergeable inputs into one mesh per (chunk, material), each instance's matrix applied to its vertices. Each mesh carries a zeroed per-vertex `windowLevel` of `levelName`
 * and `userData.reachChunk = true`. The attributes kept are those every geometry in the bucket has with the same item size. Build-time only: it allocates.
 */
export function mergeInstances(inputs: readonly MergeInput[], levelName: string, nameOf: (chunk: string, n: number) => string = (c, n) => `merged:${c}:${n}`): Merged {
  const buckets = new Map<string, number[]>();
  const kept: number[] = [];
  inputs.forEach((inp, i) => {
    if (!mergeable(inp)) {
      kept.push(i);
      return;
    }
    const id = `${inp.chunk}|${(inp.material as Material).uuid}`;
    const list = buckets.get(id);
    if (list) list.push(i);
    else buckets.set(id, [i]);
  });
  const ranges: MergeRange[][] = inputs.map(() => []);
  const meshes: Mesh[] = [];
  const v = new Vector3();
  const nm = new Matrix3();
  let n = 0;
  for (const members of buckets.values()) {
    const first = inputs[members[0]!]!;
    const names = [...Object.keys(first.geometry.attributes)].filter(
      (a) => !SKIP.has(a) && members.every((i) => inputs[i]!.geometry.getAttribute(a)?.itemSize === first.geometry.getAttribute(a)!.itemSize),
    );
    let verts = 0;
    let idx = 0;
    for (const i of members) {
      const g = inputs[i]!.geometry;
      const per = g.index ? g.index.count : g.getAttribute("position").count;
      verts += g.getAttribute("position").count * inputs[i]!.matrices.length;
      idx += per * inputs[i]!.matrices.length;
    }
    const out = new Map<string, Float32Array>(names.map((a) => [a, new Float32Array(verts * first.geometry.getAttribute(a)!.itemSize)]));
    const index = verts > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
    const mesh = new Mesh();
    let vo = 0;
    let io = 0;
    for (const i of members) {
      const { geometry: g, matrices } = inputs[i]!;
      const pos = g.getAttribute("position");
      const count = pos.count;
      const gi = g.index;
      const per = gi ? gi.count : count;
      for (const m of matrices) {
        nm.getNormalMatrix(m);
        const flip = m.determinant() < 0;
        for (const a of names) {
          const src = g.getAttribute(a)!;
          const dst = out.get(a)!;
          const size = src.itemSize;
          for (let k = 0; k < count; k++) {
            const o = (vo + k) * size;
            if (a === "position") {
              v.fromBufferAttribute(src, k).applyMatrix4(m);
              dst[o] = v.x;
              dst[o + 1] = v.y;
              dst[o + 2] = v.z;
            } else if (a === "normal") {
              v.fromBufferAttribute(src, k).applyMatrix3(nm).normalize();
              dst[o] = v.x;
              dst[o + 1] = v.y;
              dst[o + 2] = v.z;
            } else {
              for (let c = 0; c < size; c++) dst[o + c] = src.getComponent(k, c);
            }
          }
        }
        for (let t = 0; t < per; t += 3) {
          const a = gi ? gi.getX(t) : t;
          const b = gi ? gi.getX(t + 1) : t + 1;
          const c = gi ? gi.getX(t + 2) : t + 2;
          index[io + t] = vo + a;
          index[io + t + 1] = flip ? vo + c : vo + b;
          index[io + t + 2] = flip ? vo + b : vo + c;
        }
        ranges[i]!.push({ mesh, first: vo, count });
        vo += count;
        io += per;
      }
    }
    const geo = new BufferGeometry();
    for (const a of names) geo.setAttribute(a, new BufferAttribute(out.get(a)!, first.geometry.getAttribute(a)!.itemSize));
    geo.setAttribute(levelName, new BufferAttribute(new Float32Array(verts), 1));
    geo.setIndex(new BufferAttribute(index, 1));
    geo.computeBoundingSphere();
    mesh.geometry = geo;
    mesh.material = first.material;
    mesh.name = nameOf(first.chunk, n++);
    mesh.userData["reachChunk"] = true;
    mesh.raycast = () => {};
    meshes.push(mesh);
  }
  return { meshes, ranges, kept };
}

/**
 * The ground a merging tier's chunks can come within reach of (090 G1a): the opening's points, the pan clamp's room around them, and the tier's reach beyond that (the reach is measured from the look-at point,
 * which the pan clamp keeps in the room box; zoom changes the fog's range with it, never the distance). `ReachKeep`'s `minY` and `maxY` are z. Null with no points or an unbounded reach. Pure; world units.
 */
export function mergeBoundsOf(points: readonly { x: number; z: number }[], roomW: number, reachW: number): { minX: number; maxX: number; minY: number; maxY: number } | null {
  if (points.length === 0 || !Number.isFinite(reachW)) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.z);
    maxY = Math.max(maxY, p.z);
  }
  const g = roomW + reachW;
  return { minX: minX - g, maxX: maxX + g, minY: minY - g, maxY: maxY + g };
}

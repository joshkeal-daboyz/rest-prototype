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

/** What one build did, for the dev hook `__restMerge()`: why inputs were kept as instancers and how the rest were bucketed. */
export interface MergeStats {
  inputs: number;
  merged: number;
  /** Merged inputs that had several materials (groups) and were split into one piece per group. */
  split: number;
  kept: number;
  /** Kept inputs by reason, e.g. `transparent:Glass:0.5`, `array-no-groups`, `no-position`. */
  keptBy: Record<string, number>;
  pieces: number;
  buckets: number;
  meshes: number;
  vertices: number;
  /** Geometry memory of the merged meshes in bytes (attributes and index). */
  bytes: number;
}

export interface Merged {
  readonly meshes: Mesh[];
  /** By input, then by matrix, then one range per material piece (one unless the input had several materials); empty for an input kept as an instancer. */
  readonly ranges: MergeRange[][][];
  /** The inputs not merged (any transparent material, or malformed), by index. */
  readonly kept: number[];
  readonly stats: MergeStats;
}

/** One single-material part of an input: the source vertices it uses (null = all, in order) and its triangles as indices into that list. */
interface Piece {
  readonly material: Material;
  readonly verts: Int32Array | null;
  readonly index: Uint32Array;
}

/** Why an input cannot merge, or null when it can. Any transparent material keeps the whole input an instancer, so blending order is unchanged and a split input is never drawn twice. */
export function keepReason(input: Pick<MergeInput, "geometry" | "material">): string | null {
  if (input.geometry.getAttribute("position") === undefined) return "no-position";
  const mats = Array.isArray(input.material) ? input.material : [input.material];
  const t = mats.find((m) => m.transparent);
  if (t) return `transparent:${t.name}:${t.opacity}`;
  if (Array.isArray(input.material) && input.geometry.groups.length === 0) return "array-no-groups";
  if (Array.isArray(input.material)) {
    const arr = input.material;
    if (input.geometry.groups.some((g) => arr[g.materialIndex ?? 0] === undefined)) return "bad-group";
  }
  return null;
}

/** The single-material pieces of a mergeable input: itself, or one per group when it has several materials (the vertices a group uses, remapped). */
function piecesOf(input: MergeInput): Piece[] {
  const g = input.geometry;
  const gi = g.index;
  const all = (start: number, count: number): number[] => {
    const out: number[] = [];
    for (let t = start; t < start + count; t++) out.push(gi ? gi.getX(t) : t);
    return out;
  };
  if (!Array.isArray(input.material)) {
    const n = gi ? gi.count : g.getAttribute("position").count;
    return [{ material: input.material, verts: null, index: Uint32Array.from(all(0, n)) }];
  }
  const mats = input.material;
  return g.groups.map((grp) => {
    const src = all(grp.start, grp.count === Infinity ? (gi ? gi.count : g.getAttribute("position").count) - grp.start : grp.count);
    const remap = new Map<number, number>();
    const used: number[] = [];
    const index = new Uint32Array(src.length);
    src.forEach((v, k) => {
      let r = remap.get(v);
      if (r === undefined) {
        r = used.length;
        remap.set(v, r);
        used.push(v);
      }
      index[k] = r;
    });
    return { material: mats[grp.materialIndex ?? 0]!, verts: Int32Array.from(used), index };
  });
}

const SKIP = new Set(["windowLevel"]);

/**
 * Merge the mergeable inputs into one mesh per (chunk, material), each instance's matrix applied to its vertices. A multi-material input is split into one piece per group first, so its pieces
 * join the single-material ones of the same material. Each mesh carries a zeroed per-vertex `windowLevel` of `levelName` and `userData.reachChunk = true`. The attributes kept are those every geometry in the bucket
 * has with the same item size. Build-time only: it allocates.
 */
export function mergeInstances(inputs: readonly MergeInput[], levelName: string, nameOf: (chunk: string, n: number) => string = (c, n) => `merged:${c}:${n}`): Merged {
  const stats: MergeStats = { inputs: inputs.length, merged: 0, split: 0, kept: 0, keptBy: {}, pieces: 0, buckets: 0, meshes: 0, vertices: 0, bytes: 0 };
  interface Member {
    i: number;
    piece: Piece;
  }
  const buckets = new Map<string, Member[]>();
  const kept: number[] = [];
  inputs.forEach((inp, i) => {
    const why = keepReason(inp);
    if (why) {
      kept.push(i);
      stats.kept++;
      const key = why.split(":").slice(0, 3).join(":");
      stats.keptBy[key] = (stats.keptBy[key] ?? 0) + 1;
      return;
    }
    stats.merged++;
    if (Array.isArray(inp.material)) stats.split++;
    for (const piece of piecesOf(inp)) {
      stats.pieces++;
      const id = `${inp.chunk}|${piece.material.uuid}`;
      const list = buckets.get(id);
      if (list) list.push({ i, piece });
      else buckets.set(id, [{ i, piece }]);
    }
  });
  stats.buckets = buckets.size;
  const ranges: MergeRange[][][] = inputs.map(() => []);
  const meshes: Mesh[] = [];
  const v = new Vector3();
  const nm = new Matrix3();
  let n = 0;
  for (const members of buckets.values()) {
    const first = inputs[members[0]!.i]!;
    const names = [...Object.keys(first.geometry.attributes)].filter((a) => !SKIP.has(a) && members.every((m) => inputs[m.i]!.geometry.getAttribute(a)?.itemSize === first.geometry.getAttribute(a)!.itemSize));
    let verts = 0;
    let idx = 0;
    for (const { i, piece } of members) {
      const per = piece.verts ? piece.verts.length : inputs[i]!.geometry.getAttribute("position").count;
      verts += per * inputs[i]!.matrices.length;
      idx += piece.index.length * inputs[i]!.matrices.length;
    }
    const out = new Map<string, Float32Array>(names.map((a) => [a, new Float32Array(verts * first.geometry.getAttribute(a)!.itemSize)]));
    const index = verts > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
    const mesh = new Mesh();
    let vo = 0;
    let io = 0;
    // Each input's matrices are walked in order, and a split input has several pieces in this bucket or others: its k-th range for a piece is pushed in matrix order.
    for (const { i, piece } of members) {
      const { geometry: g, matrices } = inputs[i]!;
      const count = piece.verts ? piece.verts.length : g.getAttribute("position").count;
      matrices.forEach((m, k) => {
        nm.getNormalMatrix(m);
        const flip = m.determinant() < 0;
        for (const a of names) {
          const src = g.getAttribute(a)!;
          const dst = out.get(a)!;
          const size = src.itemSize;
          for (let q = 0; q < count; q++) {
            const sv = piece.verts ? piece.verts[q]! : q;
            const o = (vo + q) * size;
            if (a === "position") {
              v.fromBufferAttribute(src, sv).applyMatrix4(m);
              dst[o] = v.x;
              dst[o + 1] = v.y;
              dst[o + 2] = v.z;
            } else if (a === "normal") {
              v.fromBufferAttribute(src, sv).applyMatrix3(nm).normalize();
              dst[o] = v.x;
              dst[o + 1] = v.y;
              dst[o + 2] = v.z;
            } else {
              for (let c = 0; c < size; c++) dst[o + c] = src.getComponent(sv, c);
            }
          }
        }
        const pi = piece.index;
        for (let t = 0; t < pi.length; t += 3) {
          index[io + t] = vo + pi[t]!;
          index[io + t + 1] = vo + (flip ? pi[t + 2]! : pi[t + 1]!);
          index[io + t + 2] = vo + (flip ? pi[t + 1]! : pi[t + 2]!);
        }
        (ranges[i]![k] ??= []).push({ mesh, first: vo, count });
        vo += count;
        io += pi.length;
      });
    }
    const geo = new BufferGeometry();
    for (const a of names) geo.setAttribute(a, new BufferAttribute(out.get(a)!, first.geometry.getAttribute(a)!.itemSize));
    geo.setAttribute(levelName, new BufferAttribute(new Float32Array(verts), 1));
    geo.setIndex(new BufferAttribute(index, 1));
    geo.computeBoundingSphere();
    mesh.geometry = geo;
    mesh.material = members[0]!.piece.material;
    mesh.name = nameOf(first.chunk, n++);
    mesh.userData["reachChunk"] = true;
    mesh.raycast = () => {};
    meshes.push(mesh);
    stats.vertices += verts;
    stats.bytes += [...out.values()].reduce((s, a) => s + a.byteLength, 0) + verts * 4 + index.byteLength;
  }
  stats.meshes = meshes.length;
  return { meshes, ranges, kept, stats };
}

/**
 * The ground a merging tier's chunks can come within reach of (090 G1a): the opening's points, the pan clamp's room around them, and the tier's reach beyond that (the reach is measured from the look-at point,
 * which the pan clamp keeps in the room box; zoom changes the fog's range with it, never the distance). `ReachKeep`'s `minY` and `maxY` are z. Null with no points or an unbounded reach. Pure; world units.
 */
export function mergeBoundsOf(points: readonly { x: number; z: number }[], roomW: number, reachW: number, keep?: { minX: number; maxX: number; minY: number; maxY: number }): { minX: number; maxX: number; minY: number; maxY: number } | null {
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
  // The frame the reach always draws (`reachVisible`'s keep box) is wanted whatever its distance.
  return { minX: Math.min(minX - g, keep?.minX ?? Infinity), maxX: Math.max(maxX + g, keep?.maxX ?? -Infinity), minY: Math.min(minY - g, keep?.minY ?? Infinity), maxY: Math.max(maxY + g, keep?.maxY ?? -Infinity) };
}

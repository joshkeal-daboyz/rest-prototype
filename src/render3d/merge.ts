/**
 * Ticket 090 G1a (re-cut): the building pieces drawn as one `BatchedMesh` per shared material and attribute signature, so hundreds of instancer calls become a few dozen.
 * `mergesStatic` is the on-switch (a function of the tier, so a new tier needs no edit here); `materialKey` says which materials are the same in effect; `buildBatches` stores each shape once per batch
 * and places it by a matrix. No DOM; Three types only.
 */
import { BatchedMesh, BufferAttribute, BufferGeometry, DataTexture, FloatType, Matrix4, NearestFilter, RedFormat, Sphere, Vector3, type Material, type Texture } from "three";
import type { QualityTier } from "../core";

/** Every tier but `"high"` merges (Josh, 090: "Fast and Fastest"; Sharp keeps its instancers). */
export function mergesStatic(tier: QualityTier): boolean {
  return tier !== "high";
}

// ---- materials that are the same in effect ----

const TEXTURE_SLOTS = ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "alphaMap", "lightMap", "bumpMap"] as const;
const SCALARS = ["emissiveIntensity", "roughness", "metalness", "opacity", "transparent", "alphaTest", "side", "vertexColors", "flatShading", "depthWrite", "depthTest", "toneMapped", "fog"] as const;

/** A texture's key, or null when it cannot be told from another (no name). */
function textureKey(t: Texture): string | null {
  if (!t.name) return null;
  const img = t.image as { width?: number; height?: number } | null | undefined;
  return [t.name, img?.width ?? 0, img?.height ?? 0, t.flipY, t.colorSpace, t.wrapS, t.wrapT, t.channel, t.magFilter, t.minFilter, t.offset.x, t.offset.y, t.repeat.x, t.repeat.y, t.rotation].join(",");
}

/**
 * A key that is equal for two materials that draw the same pixel: type, colours and flags, and each set texture's name, size and sampling. Anything it cannot tell apart (an unnamed texture, a
 * `customProgramCacheKey` or `onBeforeCompile` on the source) keys by the material's uuid, so it is never joined with another. Pure.
 */
export function materialKey(m: Material): string {
  const own = (k: string): boolean => Object.prototype.hasOwnProperty.call(m, k);
  if (own("onBeforeCompile") || own("customProgramCacheKey")) return `u:${m.uuid}`;
  const a = m as unknown as Record<string, unknown>;
  // A texture in a slot this key does not list cannot be told apart, so the material is never joined with another.
  for (const [k, v] of Object.entries(a)) if ((v as { isTexture?: boolean } | null)?.isTexture === true && !(TEXTURE_SLOTS as readonly string[]).includes(k)) return `u:${m.uuid}`;
  const parts: string[] = [m.type];
  for (const c of ["color", "emissive"]) {
    const col = a[c] as { getHex?: () => number } | undefined;
    parts.push(col?.getHex ? String(col.getHex()) : "-");
  }
  for (const s of SCALARS) parts.push(String(a[s]));
  for (const slot of TEXTURE_SLOTS) {
    const t = a[slot] as Texture | null | undefined;
    if (!t) {
      parts.push("-");
      continue;
    }
    const k = textureKey(t);
    if (k === null) return `u:${m.uuid}`;
    parts.push(k);
  }
  return parts.join("|");
}

// ---- the batches ----

/** One building part: a shape and material, placed at each of `matrices` (world), in a chunk. */
export interface BatchInput {
  readonly chunk: string;
  readonly geometry: BufferGeometry;
  readonly material: Material | Material[];
  readonly matrices: readonly Matrix4[];
}

/** One chunk's share of a batch, for the reach: its sphere (ground x, z and radius) and a `visible` that hides and shows only its own instances. */
export interface BatchReach {
  readonly object: { visible: boolean };
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

/** One batch's own record: the mesh, its per-instance sphere (x, y, z, r) and triangle count, and its level texture. */
export interface BatchInfo {
  readonly mesh: BatchedMesh;
  readonly levels: DataTexture | null;
  readonly spheres: Float32Array;
  readonly triangles: Int32Array;
  readonly bytes: number;
}

/** Where one placed piece went: a batch and an instance id (one per material part of the input). */
export interface BatchAt {
  readonly mesh: BatchedMesh;
  readonly index: number;
}

/** What one build did, for the dev hook `__restMerge()`. */
export interface MergeStats {
  inputs: number;
  merged: number;
  /** Merged inputs that had several materials (groups) and were split into one part per group. */
  split: number;
  kept: number;
  /** Kept inputs by reason, e.g. `transparent:Glass:0.5`, `array-no-groups`, `no-position`. */
  keptBy: Record<string, number>;
  canonicalMaterials: number;
  batches: number;
  distinctGeometries: number;
  instances: number;
  vertices: number;
  indices: number;
  /** The batches' vertex and index buffers plus their matrix, indirect and level textures, in bytes. */
  bytes: number;
  /** What `main`'s instancers for every input would hold: the distinct source attributes once, plus each placement's matrix and level, in bytes. */
  mainBytes: number;
}

export interface Batched {
  readonly batches: BatchInfo[];
  /** By input, then by matrix, then one entry per material part (one unless the input had several materials); empty for an input kept as an instancer. */
  readonly at: BatchAt[][][];
  /** The inputs not batched (any transparent material, or malformed), by index. */
  readonly kept: number[];
  readonly reach: BatchReach[];
  readonly stats: MergeStats;
}

/** Why an input cannot be batched, or null when it can. Any transparent material keeps the whole input an instancer, so blending order is unchanged and a split input is never drawn twice. */
export function keepReason(input: Pick<BatchInput, "geometry" | "material">): string | null {
  if (input.geometry.getAttribute("position") === undefined) return "no-position";
  const mats = Array.isArray(input.material) ? input.material : [input.material];
  const t = mats.find((m) => m.transparent);
  if (t) return `transparent:${t.name}:${t.opacity}`;
  if (Array.isArray(input.material)) {
    const arr = input.material;
    if (input.geometry.groups.length === 0) return "array-no-groups";
    if (input.geometry.groups.some((g) => arr[g.materialIndex ?? 0] === undefined)) return "bad-group";
  }
  return null;
}

interface Part {
  readonly material: Material;
  readonly geometry: BufferGeometry;
}

/** One group of a multi-material geometry as a geometry of its own (the vertices it uses, remapped). Made once per (geometry, group). */
function groupGeometry(g: BufferGeometry, start: number, count: number): BufferGeometry {
  const gi = g.index;
  const total = gi ? gi.count : g.getAttribute("position").count;
  const n = count === Infinity ? total - start : count;
  const remap = new Map<number, number>();
  const used: number[] = [];
  const index = new Uint32Array(n);
  for (let k = 0; k < n; k++) {
    const v = gi ? gi.getX(start + k) : start + k;
    let r = remap.get(v);
    if (r === undefined) {
      r = used.length;
      remap.set(v, r);
      used.push(v);
    }
    index[k] = r;
  }
  const out = new BufferGeometry();
  for (const [name, src] of Object.entries(g.attributes)) {
    const arr = new (src.array.constructor as new (n: number) => Float32Array)(used.length * src.itemSize);
    for (let q = 0; q < used.length; q++) for (let c = 0; c < src.itemSize; c++) arr[q * src.itemSize + c] = src.getComponent(used[q]!, c);
    out.setAttribute(name, new BufferAttribute(arr, src.itemSize, src.normalized));
  }
  out.setIndex(new BufferAttribute(index, 1));
  return out;
}

/** The attribute signature a batch is keyed by: names, item sizes, array types, normalisation and whether it is indexed. */
function signatureOf(g: BufferGeometry): string {
  return [g.index ? "i" : "n", ...Object.entries(g.attributes).map(([k, a]) => `${k}:${a.itemSize}:${a.array.constructor.name}:${a.normalized}`).sort()].join("|");
}

const BYTES_MATRIX = 64;

/**
 * Put the batchable inputs into one `BatchedMesh` per (material, attribute signature): each distinct shape is added once (`addGeometry`) and placed once per matrix (`addInstance`, `setMatrixAt`).
 * A multi-material input is split into one part per group first, so its parts join the batches of their materials. `twinOf(material, levels)` gives the material a batch draws (the window-lit twin bound to
 * the batch's level texture), or the material itself when it has none; the batch then has no level texture. Build-time only: it allocates.
 */
export function buildBatches(
  inputs: readonly BatchInput[],
  twinOf: (material: Material, levels: DataTexture) => Material,
  nameOf: (n: number) => string = (n) => `batch:${n}`,
): Batched {
  const stats: MergeStats = { inputs: inputs.length, merged: 0, split: 0, kept: 0, keptBy: {}, canonicalMaterials: 0, batches: 0, distinctGeometries: 0, instances: 0, vertices: 0, indices: 0, bytes: 0, mainBytes: 0 };
  // What main's instancers would hold: each distinct source attribute and index once, and a matrix and a level per placement.
  const seen = new Set<unknown>();
  for (const inp of inputs) {
    for (const a of Object.values(inp.geometry.attributes)) if (!seen.has(a)) (seen.add(a), (stats.mainBytes += a.array.byteLength));
    const ix = inp.geometry.index;
    if (ix && !seen.has(ix)) (seen.add(ix), (stats.mainBytes += ix.array.byteLength));
    stats.mainBytes += inp.matrices.length * (BYTES_MATRIX + 4);
  }
  interface Placement {
    i: number;
    k: number;
    geomKey: string;
    matrix: Matrix4;
  }
  interface Group {
    material: Material;
    geoms: Map<string, BufferGeometry>;
    placements: Placement[];
    chunks: string[];
  }
  const groups = new Map<string, Group>();
  const kept: number[] = [];
  const cache = new WeakMap<BufferGeometry, Map<number, BufferGeometry>>();
  const materials = new Set<string>();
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
    let parts: (Part & { key: string })[];
    if (Array.isArray(inp.material)) {
      stats.split++;
      const mats = inp.material;
      let byGroup = cache.get(inp.geometry);
      if (!byGroup) cache.set(inp.geometry, (byGroup = new Map()));
      parts = inp.geometry.groups.map((grp, gIdx) => {
        let g = byGroup!.get(gIdx);
        if (!g) byGroup!.set(gIdx, (g = groupGeometry(inp.geometry, grp.start, grp.count)));
        return { material: mats[grp.materialIndex ?? 0]!, geometry: g, key: `${inp.geometry.uuid}:${gIdx}` };
      });
    } else {
      parts = [{ material: inp.material, geometry: inp.geometry, key: `${inp.geometry.uuid}:-` }];
    }
    for (const p of parts) {
      materials.add(p.material.uuid);
      const id = `${p.material.uuid}|${signatureOf(p.geometry)}`;
      let grp = groups.get(id);
      if (!grp) groups.set(id, (grp = { material: p.material, geoms: new Map(), placements: [], chunks: [] }));
      grp.geoms.set(p.key, p.geometry);
      inp.matrices.forEach((m, k) => {
        grp!.placements.push({ i, k, geomKey: p.key, matrix: m });
        grp!.chunks.push(inp.chunk);
      });
    }
  });
  stats.canonicalMaterials = materials.size;
  const at: BatchAt[][][] = inputs.map((inp) => inp.matrices.map(() => []));
  for (const i of kept) at[i] = [];
  const batches: BatchInfo[] = [];
  const reach: BatchReach[] = [];
  const sphere = new Sphere();
  let n = 0;
  for (const grp of groups.values()) {
    let verts = 0;
    let idx = 0;
    for (const g of grp.geoms.values()) {
      verts += g.getAttribute("position").count;
      idx += g.index ? g.index.count : 0;
    }
    const count = grp.placements.length;
    const side = Math.max(1, Math.ceil(Math.sqrt(count)));
    const levels = new DataTexture(new Float32Array(side * side), side, side, RedFormat, FloatType);
    levels.minFilter = NearestFilter;
    levels.magFilter = NearestFilter;
    levels.needsUpdate = true;
    const drawn = twinOf(grp.material, levels);
    const hasLevels = drawn !== grp.material;
    if (!hasLevels) levels.dispose();
    const mesh = new BatchedMesh(count, verts, idx, drawn);
    mesh.sortObjects = false;
    mesh.perObjectFrustumCulled = true;
    mesh.raycast = () => {};
    mesh.name = nameOf(n++);
    if (hasLevels) mesh.userData["windowLevels"] = levels;
    const ids = new Map<string, number>();
    for (const [key, g] of grp.geoms) ids.set(key, mesh.addGeometry(g));
    const spheres = new Float32Array(count * 4);
    const triangles = new Int32Array(count);
    grp.placements.forEach((p) => {
      const gid = ids.get(p.geomKey)!;
      const id = mesh.addInstance(gid);
      mesh.setMatrixAt(id, p.matrix);
      at[p.i]![p.k]!.push({ mesh, index: id });
      const g = grp.geoms.get(p.geomKey)!;
      if (g.boundingSphere === null) g.computeBoundingSphere();
      sphere.copy(g.boundingSphere!).applyMatrix4(p.matrix);
      const r = sphere.radius;
      spheres.set([sphere.center.x, sphere.center.y, sphere.center.z, r], id * 4);
      triangles[id] = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
    });
    let bytes = 0;
    for (const a of Object.values(mesh.geometry.attributes)) bytes += a.array.byteLength;
    if (mesh.geometry.index) bytes += mesh.geometry.index.array.byteLength;
    const priv = mesh as unknown as { _matricesTexture: DataTexture; _indirectTexture: DataTexture };
    bytes += (priv._matricesTexture.image.data as ArrayLike<number> & { byteLength: number }).byteLength + (priv._indirectTexture.image.data as { byteLength: number }).byteLength;
    if (hasLevels) bytes += (levels.image.data as Float32Array).byteLength;
    batches.push({ mesh, levels: hasLevels ? levels : null, spheres, triangles, bytes });
    stats.batches++;
    stats.distinctGeometries += grp.geoms.size;
    stats.instances += count;
    stats.vertices += verts;
    stats.indices += idx;
    stats.bytes += bytes;
  }
  // The reach, at main's grain: one entry per input (key, colourway, sub-mesh, chunk), its sphere built as InstancedMesh.computeBoundingSphere does (the source geometry's sphere under each placement),
  // and a `visible` that hides and shows every instance of that input, a split piece's other parts included.
  const keptSet = new Set(kept);
  inputs.forEach((inp, i) => {
    if (keptSet.has(i)) return;
    if (inp.geometry.boundingSphere === null) inp.geometry.computeBoundingSphere();
    const total = new Sphere().makeEmpty();
    for (const m of inp.matrices) total.union(sphere.copy(inp.geometry.boundingSphere!).applyMatrix4(m));
    const parts = at[i]!.flat();
    let on = true;
    reach.push({
      object: {
        get visible() {
          return on;
        },
        set visible(v: boolean) {
          if (v === on) return;
          on = v;
          for (const p of parts) p.mesh.setVisibleAt(p.index, v);
        },
      },
      x: total.center.x,
      z: total.center.z,
      r: total.radius,
    });
  });
  return { batches, at, kept, reach, stats };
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

/** True when the play view batches: a merging tier on a page with WEBGL_multi_draw (without it three issues one call per instance, more than the instancers). */
export function batchesStatic(tier: QualityTier, multiDraw: boolean): boolean {
  return multiDraw && mergesStatic(tier);
}

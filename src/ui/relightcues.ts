/**
 * The Relight's sound cues (ticket 019), pure. The timing comes from the renderer's plan (`planRelight`, passed in so this file imports nothing from the 2D map).
 * Hidden ids (ticket 081 S1: the scenery lamps the conversion adds) get no `igniteAt` time: they are returned in `sceneryAt` instead (ticket 089 A), so the sound can chime each building as it lights.
 * The duration is the plan's, unchanged.
 */

/** The part of `planRelight`'s result the cues read: each lit lamp's id in ignition order, each node's arrival time by node index, and the total length. */
export interface RelightTiming {
  readonly lampOrder: readonly string[];
  readonly nodeArrive: ArrayLike<number>;
  readonly duration: number;
}

/**
 * Ignition times (seconds): `igniteAt` for the file's own lit lamps, `sceneryAt` for the hidden lamps, each in ignition order, and the cascade's length.
 * A hidden id that is not a lamp is not in `lampOrder`, so it appears in neither list.
 */
export function relightCues(
  plan: RelightTiming,
  nodeIds: readonly string[],
  hidden: readonly string[] = [],
): { igniteAt: number[]; sceneryAt: number[]; duration: number } {
  const nodeIndex = new Map(nodeIds.map((id, i) => [id, i] as const));
  const silent = new Set(hidden);
  const timeOf = (id: string): number => plan.nodeArrive[nodeIndex.get(id) ?? 0] ?? 0;
  const igniteAt = plan.lampOrder.filter((id) => !silent.has(id)).map(timeOf);
  const sceneryAt = plan.lampOrder.filter((id) => silent.has(id)).map(timeOf);
  return { igniteAt, sceneryAt, duration: plan.duration };
}

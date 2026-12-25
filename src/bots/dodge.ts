import { ROUTE_WIDTH, TRUCK } from '../content/rules.ts'
import { naturalRadius } from '../sim/formation.ts'
import type { World } from '../sim/world.ts'

const EDGE = ROUTE_WIDTH / 2
// The walls keep the centre of the squad this far from them.
const MARGIN = 1.4
export const PLACES = Array.from({ length: 23 }, (_, index) => -EDGE + MARGIN + (index * (ROUTE_WIDTH - 2 * MARGIN)) / 22)

export const overlap = (low: number, high: number, from: number, to: number) => Math.max(0, Math.min(high, to) - Math.max(low, from))

// How far the squad reaches on each side, once it has moved there.
export const halfAt = (world: World, place: number) =>
  world.vehicle ? TRUCK.half + 0.2 : Math.min(naturalRadius(world.survivors.length), Math.max(1.1, EDGE - Math.abs(place) - 0.3)) + 0.2

// The place in front of the boss that the next blow hurts least.
export const dodge = (world: World) => {
  const soonest = Math.min(...world.blows.map((blow) => blow.left))
  const next = world.blows.filter((blow) => blow.left < soonest + 0.35)
  let best = world.x
  let least = Number.POSITIVE_INFINITY
  for (const place of PLACES) {
    const half = halfAt(world, place)
    let cost = Math.abs(place - world.x) * 0.02 + Math.abs(place - (world.boss?.x ?? 0)) * (next.length ? 0.02 : 1)
    for (const blow of next) cost += overlap(place - half, place + half, blow.x - blow.half, blow.x + blow.half) / half
    if (cost >= least) continue
    least = cost
    best = place
  }
  return best
}

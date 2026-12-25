import { ROUTE_WIDTH } from '../content/rules.ts'
import { naturalRadius } from '../sim/formation.ts'
import type { World } from '../sim/world.ts'

const EDGE = ROUTE_WIDTH / 2
// The walls keep the centre of the squad this far from them.
const MARGIN = 1.4
const PLACES = Array.from({ length: 23 }, (_, index) => -EDGE + MARGIN + (index * (ROUTE_WIDTH - 2 * MARGIN)) / 22)

const overlap = (low: number, high: number, from: number, to: number) => Math.max(0, Math.min(high, to) - Math.max(low, from))

// The place in front of the boss that the next blow hurts least.
export const dodge = (world: World) => {
  const soonest = Math.min(...world.blows.map((blow) => blow.left))
  const next = world.blows.filter((blow) => blow.left < soonest + 0.35)
  const radius = naturalRadius(world.survivors.length)
  let best = world.x
  let least = Number.POSITIVE_INFINITY
  for (const place of PLACES) {
    const half = Math.min(radius, Math.max(1.1, EDGE - Math.abs(place) - 0.3)) + 0.2
    let cost = Math.abs(place - world.x) * 0.02 + Math.abs(place - (world.boss?.x ?? 0)) * (next.length ? 0.02 : 1)
    for (const blow of next) cost += overlap(place - half, place + half, blow.x - blow.half, blow.x + blow.half) / half
    if (cost >= least) continue
    least = cost
    best = place
  }
  return best
}

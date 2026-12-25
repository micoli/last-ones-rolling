import { MINE, SPIKES } from '../content/rules.ts'
import { squadCorridor } from '../sim/formation.ts'
import type { World } from '../sim/world.ts'
import { halfAt, overlap, PLACES } from './dodge.ts'

const SIGHT = 16
const TRAP_COST = 10
const FIRE_COST = 2

interface Danger {
  x: number
  half: number
  cost: number
}

const dangersAhead = (world: World) => {
  const dangers: Danger[] = []
  for (const { x, z, kind } of world.traps) {
    if (z < world.z - world.depth - 1 || z > world.z + SIGHT) continue
    dangers.push({ x, half: 0.2 + (kind === 'spikes' ? SPIKES.half : MINE.trigger), cost: TRAP_COST })
  }
  const crossing = (x: number, z: number, slope: number) => dangers.push({ x: x + slope * (z - world.z), half: 0.5, cost: FIRE_COST })
  for (const { x, z, hp, burst } of world.zombies) if (burst && hp > 0) crossing(x, z, burst.slope)
  for (const { x, z, slope, kind } of world.spits) if (kind === 'round' && z > world.z) crossing(x, z, slope)
  return dangers
}

// The place nearest to the one wanted that keeps clear of traps and lines of fire.
export const sidestep = (world: World, wanted: number) => {
  const dangers = dangersAhead(world)
  if (dangers.length === 0) return wanted
  const { low, high } = squadCorridor(world)
  let best = wanted
  let least = Number.POSITIVE_INFINITY
  for (const place of PLACES) {
    if (place < low + 1 || place > high - 1) continue
    const half = halfAt(world, place)
    let cost = Math.abs(place - wanted) * 0.25 + Math.abs(place - world.x) * 0.02
    for (const danger of dangers) {
      cost += (danger.cost * overlap(place - half, place + half, danger.x - danger.half, danger.x + danger.half)) / half
    }
    if (cost >= least) continue
    least = cost
    best = place
  }
  return best
}

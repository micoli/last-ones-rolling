import { MAX_SURVIVORS, STEP, SURVIVOR_SPACING } from '../content/rules.ts'
import { random } from './random.ts'
import { type Corridor, corridorAt } from './route.ts'
import type { World } from './world.ts'

const GOLDEN_ANGLE = 2.399963229728653
const MIN_HALF = 1.1
const EDGE = 0.3
const MAX_STRETCH = 1.9
const FOLLOW = 9 * STEP

// Rounded: sines may differ in their last digits from one browser to the next, and the game must not.
const round = (value: number) => Math.round(value * 1e4) / 1e4

const SLOTS = Array.from({ length: MAX_SURVIVORS }, (_, index) => {
  const radius = SURVIVOR_SPACING * Math.sqrt(index)
  return { x: round(radius * Math.sin(index * GOLDEN_ANGLE)), z: round(radius * Math.cos(index * GOLDEN_ANGLE)) }
})

export const naturalRadius = (count: number) => SURVIVOR_SPACING * Math.sqrt(count)

export const squadCorridor = (world: World): Corridor => corridorAt(world.level, world.x, world.z - 0.5, world.z + world.depth + 0.5)

export const clampSteering = (world: World, corridor: Corridor, x: number) => {
  const margin = Math.min(naturalRadius(world.survivors.length), MIN_HALF) + EDGE
  return Math.min(corridor.high - margin, Math.max(corridor.low + margin, x))
}

// The squad is a disc that narrows and stretches when a wall comes close.
export const arrange = (world: World, corridor: Corridor) => {
  const radius = naturalRadius(world.survivors.length)
  const room = Math.max(MIN_HALF, Math.min(world.x - corridor.low, corridor.high - world.x) - EDGE)
  const narrow = Math.min(1, room / Math.max(radius, 0.01))
  const stretch = Math.min(MAX_STRETCH, 1 / narrow)
  world.half = radius * narrow
  world.depth = radius * stretch
  const { survivors } = world
  for (let index = 0; index < survivors.length; index++) {
    const survivor = survivors[index]!
    const slot = SLOTS[index]!
    survivor.x += (world.x + slot.x * narrow - survivor.x) * FOLLOW * 2
    survivor.dz += (slot.z * stretch - survivor.dz) * FOLLOW
  }
}

export const recruit = (world: World, count: number) => {
  const joining = Math.min(count, MAX_SURVIVORS - world.survivors.length)
  for (let index = 0; index < joining; index++) {
    world.survivors.push({ id: world.nextId++, x: world.x, dz: -world.depth * 0.6 })
  }
  world.overflow += count - joining
}

export const killSurvivor = (world: World, index: number) => {
  const { survivors } = world
  const survivor = survivors[index]!
  world.events.push({ type: 'survivorKilled', x: survivor.x, z: world.z + survivor.dz })
  const last = survivors.pop()!
  if (index < survivors.length) survivors[index] = last
}

// What a blow takes at this difficulty. Fractions become a chance; at the base difficulty nothing is drawn.
export const toll = (world: World, kills: number) => {
  if (world.force === 1) return kills
  const exact = kills * world.force
  return Math.floor(exact) + (random(world.random) < exact % 1 ? 1 : 0)
}

export const nearestSurvivor = (world: World, x: number, z: number, reach: number) => {
  let nearest = -1
  let best = reach * reach
  const dz = z - world.z
  for (let index = 0; index < world.survivors.length; index++) {
    const survivor = world.survivors[index]!
    const distance = (survivor.x - x) ** 2 + (survivor.dz - dz) ** 2
    if (distance >= best) continue
    best = distance
    nearest = index
  }
  return nearest
}

export const killAround = (world: World, x: number, z: number, reach: number, kills: number) => {
  for (let count = 0; count < kills; count++) {
    const index = nearestSurvivor(world, x, z, reach)
    if (index < 0) return
    killSurvivor(world, index)
  }
}

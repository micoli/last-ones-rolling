import { between, type Random, random } from '../sim/random.ts'
import { laneAt, laneCentre, laneWidth } from '../sim/route.ts'
import type { World } from '../sim/world.ts'
import { dodge } from './dodge.ts'
import { forecast } from './forecast.ts'
import type { Profile } from './profile.ts'
import { sidestep } from './sidestep.ts'

const LOYALTY = 0.4

export interface Player {
  steer: (world: World) => number
}

const bestLane = (world: World) => {
  const current = laneAt(world.level, world.x)
  let best = current
  let most = Number.NEGATIVE_INFINITY
  for (let lane = 0; lane < world.level.lanes; lane++) {
    const value = forecast(world, lane) + (lane === current ? LOYALTY : -Math.abs(lane - current) * 0.2)
    if (value <= most) continue
    most = value
    best = lane
  }
  return best
}

// Within its lane, it lines up with what comes first.
const lineUp = (world: World, lane: number) => {
  const centre = laneCentre(world.level, lane)
  const room = laneWidth(world.level) / 2 - 0.7
  const pickup = world.pickups.find((candidate) => candidate.z > world.z && laneAt(world.level, candidate.x) === lane)
  if (pickup) return pickup.x
  let total = 0
  let weight = 0
  for (const zombie of world.zombies) {
    const distance = zombie.z - world.z
    if (distance < 0 || distance > 16 || laneAt(world.level, zombie.x) !== lane) continue
    const pull = 1 / (1 + distance)
    total += zombie.x * pull
    weight += pull
  }
  const x = weight > 0 ? total / weight : centre
  return Math.min(centre + room, Math.max(centre - room, x))
}

export const createPlayer = (profile: Profile, seed: number): Player => {
  const luck: Random = { seed: seed * 104729 + 17 }
  const orders: { at: number; x: number }[] = []
  let nextLook = 0
  let target = 0
  let choiceAt = -1
  let whim: number | null = null
  let faced = 0
  let frozen = false

  const look = (world: World) => {
    const facing = world.boss !== null && world.z > world.level.length - 3
    if (facing) {
      const attack = world.boss!.attacks
      if (attack !== faced) {
        faced = attack
        frozen = random(luck) < profile.blunders
      }
      return frozen && world.blows.length > 0 ? world.x : dodge(world)
    }
    const upcoming = world.rows[0]?.at ?? world.crates.find((crate) => crate.z > world.z)?.z ?? -1
    if (upcoming !== choiceAt) {
      choiceAt = upcoming
      whim = random(luck) < profile.blunders ? Math.floor(random(luck) * world.level.lanes) : null
    }
    return sidestep(world, lineUp(world, whim ?? bestLane(world)))
  }

  const steer = (world: World) => {
    if (world.time >= nextLook) {
      nextLook = world.time + 0.1
      orders.push({ at: world.time + profile.reaction, x: look(world) + between(luck, -profile.tremor, profile.tremor) })
    }
    while (orders.length > 0 && orders[0]!.at <= world.time) target = orders.shift()!.x
    return target
  }
  return { steer }
}

import { CRATE_SIZE, PICKUP_REACH, ROADBLOCK, SURVIVOR_RADIUS, TRUCK } from '../content/rules.ts'
import type { Load } from '../content/types.ts'
import { killSurvivor, recruit } from './formation.ts'
import { laneAt } from './route.ts'
import { batter, onVehicle } from './vehicle.ts'
import type { Gate, World } from './world.ts'

export const outcome = (count: number, gate: Pick<Gate, 'op' | 'value'>) => {
  if (gate.op === 'mul') return count * gate.value
  if (gate.op === 'div') return Math.ceil(count / gate.value)
  return Math.max(0, count + gate.value)
}

const cross = (world: World, gate: Gate) => {
  const count = world.survivors.length
  const gained = outcome(count, gate) - count
  if (gained > 0) recruit(world, gained)
  for (let lost = 0; lost < -gained; lost++) killSurvivor(world, world.survivors.length - 1)
  world.events.push({ type: 'gatePassed', op: gate.op, value: gate.value, gained, lane: gate.lane, at: gate.at })
}

export const passGates = (world: World) => {
  while (world.rows.length > 0 && world.rows[0]!.at <= world.z) {
    const row = world.rows.shift()!
    const lane = laneAt(world.level, world.x)
    const gate = row.gates.find((candidate) => candidate.lane === lane)
    if (gate) cross(world, gate)
  }
}

export const touchCrates = (world: World) => {
  const reach = CRATE_SIZE / 2 + SURVIVOR_RADIUS * 0.6
  let kept = 0
  for (const crate of world.crates) {
    if (crate.hp <= 0 || crate.z < world.z - 10) continue
    if (world.vehicle) {
      if (onVehicle(world, crate.x, crate.z, CRATE_SIZE / 2)) {
        batter(world, TRUCK.crate)
        world.events.push({ type: 'crateBroken', x: crate.x, z: crate.z, opened: false })
      } else world.crates[kept++] = crate
      continue
    }
    let touched = false
    if (crate.z - world.z < world.depth + reach) {
      for (let index = world.survivors.length - 1; index >= 0; index--) {
        const survivor = world.survivors[index]!
        if (Math.abs(survivor.x - crate.x) > reach || Math.abs(world.z + survivor.dz - crate.z) > reach) continue
        killSurvivor(world, index)
        touched = true
      }
    }
    // It wears down on those who hit it: a big squad pays for its width, not for its whole length.
    if (touched) {
      crate.hp -= crate.full / 20
      if (crate.hp <= 0) {
        world.events.push({ type: 'crateBroken', x: crate.x, z: crate.z, opened: false })
        continue
      }
    }
    world.crates[kept++] = crate
  }
  world.crates.length = kept
}

export const touchRoadblock = (world: World) => {
  const [block] = world.roadblocks
  if (!block) return
  if (block.hp <= 0) {
    world.roadblocks.shift()
    world.events.push({ type: 'roadblockBroken', z: block.z })
    return
  }
  if (world.z + world.depth < block.z - ROADBLOCK.depth) return
  world.crashed = true
  world.events.push({ type: 'crashed' })
}

const take = (world: World, load: Load) => {
  if (load === 'truck') {
    world.vehicle = { hp: TRUCK.hp }
    world.events.push({ type: 'vehicleTaken' })
    return
  }
  world.weapon = load
  world.cooldown = 0
  world.events.push({ type: 'weaponTaken', weapon: load })
}

export const takePickups = (world: World) => {
  let kept = 0
  for (const pickup of world.pickups) {
    const near = Math.abs(pickup.z - world.z) < world.depth + 0.5 && Math.abs(pickup.x - world.x) < world.half + PICKUP_REACH
    if (near) take(world, pickup.holds)
    else if (pickup.z > world.z - 10) world.pickups[kept++] = pickup
  }
  world.pickups.length = kept
}

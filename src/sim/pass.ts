import { CRATE_SIZE, PICKUP_REACH, SURVIVOR_RADIUS } from '../content/rules.ts'
import { killSurvivor, recruit } from './formation.ts'
import { laneAt } from './route.ts'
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

export const takePickups = (world: World) => {
  let kept = 0
  for (const pickup of world.pickups) {
    const near = Math.abs(pickup.z - world.z) < world.depth + 0.5 && Math.abs(pickup.x - world.x) < world.half + PICKUP_REACH
    if (near) {
      world.weapon = pickup.weapon
      world.cooldown = 0
      world.events.push({ type: 'weaponTaken', weapon: pickup.weapon })
    } else if (pickup.z > world.z - 10) world.pickups[kept++] = pickup
  }
  world.pickups.length = kept
}

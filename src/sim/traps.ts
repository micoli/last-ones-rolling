import { MINE, SPIKES, TRUCK } from '../content/rules.ts'
import { hurtAround } from './fire.ts'
import { killAround, killSurvivor, touchesSquad } from './formation.ts'
import { batter } from './vehicle.ts'
import type { Trap, World } from './world.ts'

const impale = (world: World, trap: Trap) => {
  for (let index = world.survivors.length - 1; index >= 0; index--) {
    const survivor = world.survivors[index]!
    if (Math.abs(survivor.x - trap.x) > SPIKES.half || Math.abs(world.z + survivor.dz - trap.z) > SPIKES.depth) continue
    killSurvivor(world, index)
  }
}

const rolledOver = (world: World, { x, z }: Trap) =>
  Math.abs(x - world.x) < TRUCK.half + SPIKES.half && Math.abs(z - world.z) < TRUCK.depth + SPIKES.depth

const explode = (world: World, { x, z }: Trap) => {
  world.events.push({ type: 'blast', x, z, radius: MINE.radius })
  hurtAround(world, x, z, MINE.radius, MINE.damage)
  killAround(world, x, z, MINE.radius, MINE.kills)
}

export const springTraps = (world: World) => {
  let kept = 0
  for (const trap of world.traps) {
    if (trap.z < world.z - 10) continue
    if (trap.kind === 'spikes' && world.vehicle) {
      if (rolledOver(world, trap)) {
        batter(world, TRUCK.spikes)
        continue
      }
    } else if (trap.kind === 'spikes') impale(world, trap)
    else if (touchesSquad(world, trap.x, trap.z, MINE.trigger)) {
      explode(world, trap)
      continue
    }
    world.traps[kept++] = trap
  }
  world.traps.length = kept
}

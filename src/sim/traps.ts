import { MINE, SPIKES } from '../content/rules.ts'
import { hurtAround } from './fire.ts'
import { killAround, killSurvivor, nearestSurvivor } from './formation.ts'
import type { Trap, World } from './world.ts'

const impale = (world: World, trap: Trap) => {
  for (let index = world.survivors.length - 1; index >= 0; index--) {
    const survivor = world.survivors[index]!
    if (Math.abs(survivor.x - trap.x) > SPIKES.half || Math.abs(world.z + survivor.dz - trap.z) > SPIKES.depth) continue
    killSurvivor(world, index)
  }
}

const explode = (world: World, { x, z }: Trap) => {
  world.events.push({ type: 'blast', x, z, radius: MINE.radius })
  hurtAround(world, x, z, MINE.radius, MINE.damage)
  killAround(world, x, z, MINE.radius, MINE.kills)
}

export const springTraps = (world: World) => {
  let kept = 0
  for (const trap of world.traps) {
    if (trap.z < world.z - 10) continue
    if (trap.kind === 'spikes') impale(world, trap)
    else if (nearestSurvivor(world, trap.x, trap.z, MINE.trigger) >= 0) {
      explode(world, trap)
      continue
    }
    world.traps[kept++] = trap
  }
  world.traps.length = kept
}

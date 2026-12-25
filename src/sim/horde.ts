import { GUN, RUN_SPEED, SPIT, STEP, SURVIVOR_RADIUS, WAKE_DISTANCE, ZOMBIES } from '../content/rules.ts'
import { explodeBloater } from './fire.ts'
import { killAround, toll, touchesSquad } from './formation.ts'
import { corridorAt } from './route.ts'
import type { World, Zombie } from './world.ts'

const spit = (world: World, zombie: Zombie) => {
  zombie.timer -= STEP
  if (zombie.timer > 0) return
  zombie.timer = SPIT.every
  const flight = Math.max(1, zombie.z - world.z)
  world.spits.push({ id: world.nextId++, kind: 'spit', x: zombie.x, z: zombie.z - 0.5, slope: (world.x + zombie.aim - zombie.x) / flight })
  world.events.push({ type: 'spat', x: zombie.x, z: zombie.z })
}

const shoot = (world: World, zombie: Zombie) => {
  zombie.timer -= STEP
  const { burst } = zombie
  if (!burst) {
    if (zombie.timer > 0) return
    const flight = Math.max(1, zombie.z - world.z)
    zombie.burst = { slope: (world.x + zombie.aim * world.half - zombie.x) / flight, left: GUN.aim, rounds: GUN.rounds }
    world.events.push({ type: 'aimed' })
    return
  }
  burst.left -= STEP
  if (burst.left > 0) return
  burst.left = GUN.gap
  burst.rounds--
  world.spits.push({ id: world.nextId++, kind: 'round', x: zombie.x, z: zombie.z - 0.5, slope: burst.slope })
  world.events.push({ type: 'roundFired', x: zombie.x, z: zombie.z })
  if (burst.rounds > 0) return
  zombie.burst = null
  zombie.timer = GUN.every
}

const walk = (world: World, zombie: Zombie) => {
  const { speed, drift, radius } = ZOMBIES[zombie.kind]
  // Nothing makes it move once it has stopped to shoot.
  if (zombie.kind === 'gunner' && zombie.z - world.z < GUN.reach) return shoot(world, zombie)
  const near = zombie.z - world.z < SPIT.reach
  if (zombie.kind === 'spitter' && near) spit(world, zombie)
  // A spitter backs away as the squad runs, but slower than it.
  zombie.z += (zombie.kind === 'spitter' && near ? RUN_SPEED * 0.55 : -speed) * STEP
  const target = world.x + zombie.aim * world.half
  const stride = Math.min(Math.abs(target - zombie.x), drift * STEP) * Math.sign(target - zombie.x)
  const { low, high } = corridorAt(world.level, zombie.x, zombie.z - 0.3, zombie.z + 0.3)
  zombie.x = Math.min(high - radius, Math.max(low + radius, zombie.x + stride))
}

const bite = (world: World, zombie: Zombie) => {
  const { kind, x, z } = zombie
  const { kills, radius } = ZOMBIES[kind]
  if (z - world.z > world.depth + 1.5 || world.z - z > world.depth + 1.5) return
  const reach = radius + SURVIVOR_RADIUS
  if (!touchesSquad(world, x, z, reach)) return
  zombie.hp = 0
  world.events.push({ type: 'zombieKilled', x, z, kind })
  if (kind === 'bloater') return explodeBloater(world, x, z)
  killAround(world, x, z, reach + 0.9, toll(world, kills))
}

export const moveHorde = (world: World) => {
  // Zombies wait behind a roadblock as long as it stands.
  const sight = Math.min(world.z + WAKE_DISTANCE, world.roadblocks[0]?.z ?? Number.POSITIVE_INFINITY)
  let kept = 0
  for (const zombie of world.zombies) {
    if (zombie.hp <= 0 || zombie.z < world.z - 10) continue
    zombie.awake ||= zombie.z < sight
    if (zombie.awake) {
      walk(world, zombie)
      bite(world, zombie)
    }
    world.zombies[kept++] = zombie
  }
  world.zombies.length = kept
}

export const flySpits = (world: World) => {
  let kept = 0
  for (const drop of world.spits) {
    const { speed, radius } = drop.kind === 'round' ? GUN : SPIT
    drop.z -= speed * STEP
    drop.x += drop.slope * speed * STEP
    if (touchesSquad(world, drop.x, drop.z, radius)) killAround(world, drop.x, drop.z, radius + 0.6, toll(world, 1))
    else if (drop.z > world.z - 8) world.spits[kept++] = drop
  }
  world.spits.length = kept
}

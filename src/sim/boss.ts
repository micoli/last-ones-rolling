import { BOSS_DISTANCE, BOSSES, LEAST_KILLS, ROUTE_WIDTH, STEP, WARNING, ZOMBIES } from '../content/rules.ts'
import type { ZombieId } from '../content/types.ts'
import { killSurvivor } from './formation.ts'
import { between, random } from './random.ts'
import type { Blow, Boss, World } from './world.ts'

const EDGE = ROUTE_WIDTH / 2
const GAP = 3.2

const strip = (world: World, low: number, high: number, left = WARNING) => {
  world.blows.push({ id: world.nextId++, x: (low + high) / 2, z: world.z, half: (high - low) / 2, radius: 0, left })
}

const pool = (world: World, x: number, z: number, radius: number, left = WARNING) => {
  world.blows.push({ id: world.nextId++, x, z, half: radius, radius, left })
}

const call = (world: World, boss: Boss, kind: ZombieId, count: number) => {
  const tough = Math.max(1, boss.spec.hp / 1500)
  for (let index = 0; index < count; index++) {
    const x = between(world.random, -EDGE + 0.6, EDGE - 0.6)
    const z = world.z + BOSS_DISTANCE + between(world.random, 0, 3)
    world.zombies.push({
      id: world.nextId++,
      kind,
      x,
      z,
      hp: ZOMBIES[kind].hp * tough,
      tough,
      aim: 0,
      timer: 0,
      awake: true,
      burst: null,
    })
  }
}

// The side of the road where the squad stands.
const home = (x: number) => (x > 0 ? 1 : -1)

const attack = (world: World, boss: Boss) => {
  const { kind, reinforced } = boss.spec
  const { x } = world
  if (kind === 'towman') {
    const half = reinforced ? 1.9 : 1.6
    strip(world, x - half, x + half)
  }
  if (kind === 'boilerman') {
    // The two pools leave the widest side free, and the third one falls where the squad has just taken shelter.
    const free = x > 0 ? -1 : 1
    pool(world, x, world.z, reinforced ? 1.8 : 1.6)
    pool(world, -free * between(world.random, 3, 3.8), world.z + between(world.random, -2, 2), 1.5)
    if (reinforced) pool(world, free * 3.4, world.z, 1.8, WARNING + 1)
  }
  if (kind === 'anchor') {
    // Along a wall, where a large squad can narrow down to fit.
    const side = random(world.random) < 0.65 === x > 0 ? -1 : 1
    const inner = side * (EDGE - GAP)
    strip(world, Math.min(inner, -side * EDGE), Math.max(inner, -side * EDGE), WARNING + 0.25)
  }
  if (kind === 'mole') {
    strip(world, x - 1.5, x + 1.5)
    if (boss.attacks % 3 === 1) call(world, boss, 'walker', reinforced ? 14 : 8)
  }
  if (kind === 'snowplough') {
    const side = x < 0 ? -1 : 1
    strip(world, Math.min(0, side * EDGE), Math.max(0, side * EDGE))
    strip(world, Math.min(0, -side * EDGE), Math.max(0, -side * EDGE), WARNING + (reinforced ? 1 : 1.2))
  }
  if (kind === 'driller') {
    // Bores where the squad stands, then where it flees.
    const way = x > 0 ? -1 : 1
    pool(world, x, world.z, 1.8)
    pool(world, x + way * 3.2, world.z, 1.7, WARNING + 0.8)
    if (reinforced) pool(world, x, world.z, 1.8, WARNING + 1.6)
  }
  if (kind === 'crane') {
    // Containers on all of the road but the far wall, then a last one there.
    const inner = -home(x) * (EDGE - GAP)
    strip(world, Math.min(inner, home(x) * EDGE), Math.max(inner, home(x) * EDGE))
    strip(world, Math.min(inner, -home(x) * EDGE), Math.max(inner, -home(x) * EDGE), WARNING + (reinforced ? 1 : 1.2))
  }
  if (kind === 'logger') {
    // Three logs, one third of the road after the other, from the side of the squad.
    const side = home(x)
    for (let log = 0; log < 3; log++) {
      const middle = side * (1 - log) * 3
      strip(world, middle - 1.5, middle + 1.5, WARNING + log * (reinforced ? 0.65 : 0.8))
    }
  }
  if (kind === 'sergeant') {
    strip(world, x - 1.4, x + 1.4)
    if (reinforced) strip(world, -x - 1.4, -x + 1.4, WARNING + 1)
    if (boss.attacks % 3 === 1) call(world, boss, 'gunner', reinforced ? 2 : 1)
  }
  if (kind === 'wrecker') {
    const inner = EDGE - GAP
    if (boss.attacks % 2 === 0) {
      strip(world, -inner, inner)
      // The ball swings back on the side where the squad stood.
      if (reinforced) strip(world, Math.min(home(x) * inner, home(x) * EDGE), Math.max(home(x) * inner, home(x) * EDGE), WARNING + 0.8)
    } else strip(world, Math.min(-home(x) * inner, home(x) * EDGE), Math.max(-home(x) * inner, home(x) * EDGE))
  }
  boss.attacks++
  world.events.push({ type: 'bossWarned' })
}

const strike = (world: World, boss: Boss, blow: Blow) => {
  const { survivors } = world
  // Pools come together: each takes its part.
  const share = blow.radius ? boss.spec.share / 2 : boss.spec.share
  let kills = Math.max(LEAST_KILLS, Math.ceil(survivors.length * share))
  for (let index = survivors.length - 1; index >= 0 && kills > 0; index--) {
    const survivor = survivors[index]!
    const inside = blow.radius
      ? (survivor.x - blow.x) ** 2 + (world.z + survivor.dz - blow.z) ** 2 < blow.radius ** 2
      : Math.abs(survivor.x - blow.x) < blow.half
    if (!inside) continue
    killSurvivor(world, index)
    kills--
  }
  world.events.push({ type: 'bossStruck', blow })
}

export const fightBoss = (world: World) => {
  const { boss } = world
  if (!boss) return
  if (boss.hp <= 0) {
    world.events.push({ type: 'bossKilled', x: boss.x, z: boss.z })
    world.blows.length = 0
    world.boss = null
    return
  }
  if (world.z < world.level.length) return
  const { drift } = BOSSES[boss.spec.kind]
  const gap = world.x * 0.8 - boss.x
  boss.x += Math.min(Math.abs(gap), drift * STEP) * Math.sign(gap)
  boss.timer -= STEP
  if (boss.timer <= 0) {
    boss.timer = boss.spec.pace
    attack(world, boss)
  }
  let kept = 0
  for (const blow of world.blows) {
    blow.left -= STEP
    if (blow.left <= 0) strike(world, boss, blow)
    else world.blows[kept++] = blow
  }
  world.blows.length = kept
}

import { BLOAT, BOSSES, BULLET_SPEED, CRATE_SIZE, MAX_SHOOTERS, ROADBLOCK, STEP, WEAPONS, ZOMBIES } from '../content/rules.ts'
import { killAround, toll } from './formation.ts'
import { laneStart, laneWidth } from './route.ts'
import type { Bullet, Crate, Gate, World, Zombie } from './world.ts'

const STRIDE = BULLET_SPEED * STEP

export const explodeBloater = (world: World, x: number, z: number) => {
  world.events.push({ type: 'blast', x, z, radius: BLOAT.radius })
  hurtAround(world, x, z, BLOAT.radius, BLOAT.damage)
  killAround(world, x, z, BLOAT.radius, toll(world, ZOMBIES.bloater.kills))
}

export const hurtZombie = (world: World, zombie: Zombie, damage: number) => {
  if (zombie.hp <= 0) return
  zombie.hp -= damage
  if (zombie.hp > 0) return
  world.events.push({ type: 'zombieKilled', x: zombie.x, z: zombie.z, kind: zombie.kind })
  if (zombie.kind === 'bloater') explodeBloater(world, zombie.x, zombie.z)
}

export const hurtAround = (world: World, x: number, z: number, radius: number, damage: number) => {
  for (const zombie of world.zombies) {
    if (zombie.hp <= 0 || Math.abs(zombie.z - z) > radius + 1) continue
    const reach = radius + ZOMBIES[zombie.kind].radius
    if ((zombie.x - x) ** 2 + (zombie.z - z) ** 2 < reach * reach) hurtZombie(world, zombie, damage)
  }
}

const hurtCrate = (world: World, crate: Crate, damage: number) => {
  crate.hp -= damage
  if (crate.hp > 0) return
  world.events.push({ type: 'crateBroken', x: crate.x, z: crate.z, opened: true })
  world.pickups.push({ id: world.nextId++, x: crate.x, z: crate.z, holds: crate.holds })
}

export const chargeable = (gate: Gate) => (gate.op === 'add' || gate.op === 'sub') && gate.value - gate.base < gate.charge.limit

const chargeGate = (world: World, gate: Gate, damage: number) => {
  const { charge } = gate
  gate.received += damage
  const gained = Math.min(charge.limit, Math.floor(gate.received / charge.damage))
  if (gate.base + gained === gate.value) return
  gate.value = gate.base + gained
  world.events.push({ type: 'gateCharged', id: gate.id })
}

export const fire = (world: World) => {
  world.cooldown -= STEP
  if (world.cooldown > 0) return
  const weapon = WEAPONS[world.weapon]
  world.cooldown += 1 / (weapon.rate * world.bonus.rate)
  const count = world.survivors.length
  const shooters = Math.min(count, MAX_SHOOTERS)
  const damage = (weapon.damage * world.bonus.damage * count) / shooters
  world.volley++
  for (let shooter = 0; shooter < shooters; shooter++) {
    const survivor = world.survivors[Math.floor(((shooter + (world.volley % 5) / 5) * count) / shooters)]!
    for (let pellet = 0; pellet < weapon.pellets; pellet++) {
      const fan = weapon.pellets > 1 ? pellet - (weapon.pellets - 1) / 2 : ((shooter + world.volley) % 3) - 1
      world.bullets.push({
        id: world.nextId++,
        x: survivor.x,
        z: world.z + survivor.dz + 0.4,
        slope: fan * weapon.spread,
        left: weapon.range,
        damage,
        weapon: world.weapon,
        hit: weapon.pierce ? [] : null,
      })
    }
  }
  world.events.push({ type: 'shot', weapon: world.weapon })
}

// Awake zombies by metre of route, rebuilt at each step: a volley only looks at its neighbours.
const CELLS = 64
const cells: Zombie[][] = Array.from({ length: CELLS }, () => [])

const sortZombies = (world: World) => {
  const base = Math.floor(world.z) - 12
  for (const cell of cells) cell.length = 0
  for (const zombie of world.zombies) {
    const cell = Math.floor(zombie.z) - base
    if (cell >= 0 && cell < CELLS) cells[cell]!.push(zombie)
  }
  return base
}

const hitSomething = (world: World, bullet: Bullet, x: number, z: number) => {
  const { blast } = WEAPONS[bullet.weapon]
  world.events.push({ type: 'hit', x, z })
  if (!blast) return
  world.events.push({ type: 'blast', x, z, radius: blast })
  hurtAround(world, x, z, blast, bullet.damage)
}

const hitGates = (world: World, bullet: Bullet, before: number) => {
  const width = laneWidth(world.level)
  for (const row of world.rows) {
    if (row.at < before || row.at > bullet.z) continue
    for (const gate of row.gates) {
      const start = laneStart(world.level, gate.lane)
      if (bullet.x < start || bullet.x >= start + width || !chargeable(gate)) continue
      chargeGate(world, gate, bullet.damage)
      hitSomething(world, bullet, bullet.x, row.at)
      return true
    }
  }
  return false
}

const hitCrates = (world: World, bullet: Bullet, before: number) => {
  for (const crate of world.crates) {
    const front = crate.z - CRATE_SIZE / 2
    if (crate.hp <= 0 || bullet.z < front || before > crate.z + CRATE_SIZE / 2 || Math.abs(bullet.x - crate.x) > CRATE_SIZE / 2) continue
    hurtCrate(world, crate, bullet.damage)
    hitSomething(world, bullet, bullet.x, front)
    if (bullet.hit) bullet.left = 0
    return true
  }
  return false
}

const hitRoadblock = (world: World, bullet: Bullet) => {
  const [block] = world.roadblocks
  const front = block ? block.z - ROADBLOCK.depth : Number.POSITIVE_INFINITY
  if (!block || block.hp <= 0 || bullet.z < front) return false
  block.hp -= bullet.damage
  hitSomething(world, bullet, bullet.x, front)
  return true
}

const hitZombies = (world: World, bullet: Bullet, before: number, base: number) => {
  const first = Math.max(0, Math.floor(before) - base - 1)
  const last = Math.min(CELLS - 1, Math.floor(bullet.z) - base + 1)
  for (let cell = first; cell <= last; cell++) {
    for (const zombie of cells[cell]!) {
      const { radius } = ZOMBIES[zombie.kind]
      if (zombie.hp <= 0 || Math.abs(zombie.x - bullet.x) > radius) continue
      if (zombie.z + radius < before || zombie.z - radius > bullet.z) continue
      if (bullet.hit) {
        if (bullet.hit.includes(zombie.id)) continue
        bullet.hit.push(zombie.id)
        hurtZombie(world, zombie, bullet.damage)
        continue
      }
      if (WEAPONS[bullet.weapon].blast) {
        hitSomething(world, bullet, bullet.x, zombie.z)
        return true
      }
      const absorbed = Math.min(zombie.hp, bullet.damage)
      world.events.push({ type: 'hit', x: bullet.x, z: zombie.z })
      hurtZombie(world, zombie, absorbed)
      // A bullet that stands for several goes on with what it has left.
      bullet.damage -= absorbed
      if (bullet.damage < 0.05) return true
    }
  }
  return false
}

const hitBoss = (world: World, bullet: Bullet) => {
  const { boss } = world
  if (!boss || boss.hp <= 0) return false
  const { radius } = BOSSES[boss.spec.kind]
  if (Math.abs(boss.x - bullet.x) > radius || bullet.z < boss.z - radius * 0.6) return false
  boss.hp -= bullet.damage
  hitSomething(world, bullet, bullet.x, boss.z - radius * 0.6)
  return true
}

export const flyBullets = (world: World) => {
  const base = sortZombies(world)
  let kept = 0
  for (const bullet of world.bullets) {
    const before = bullet.z
    bullet.z += STRIDE
    bullet.x += bullet.slope * STRIDE
    bullet.left -= STRIDE
    const spent =
      hitGates(world, bullet, before) ||
      hitCrates(world, bullet, before) ||
      hitZombies(world, bullet, before, base) ||
      hitRoadblock(world, bullet) ||
      hitBoss(world, bullet) ||
      bullet.left <= 0
    if (!spent) world.bullets[kept++] = bullet
  }
  world.bullets.length = kept
}

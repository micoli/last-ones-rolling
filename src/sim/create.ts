import { DIFFICULTIES, type DifficultyId, harden } from '../content/difficulty.ts'
import { BOSS_DISTANCE, STEP, SURVIVOR_SPACING, ZOMBIES } from '../content/rules.ts'
import type { HordeItem, Level } from '../content/types.ts'
import { type Bonus, NO_BONUS } from '../content/upgrades.ts'
import { arrange, recruit } from './formation.ts'
import { between } from './random.ts'
import { corridorAt, laneCentre, laneWidth } from './route.ts'
import type { World } from './world.ts'

const ROW_GAP = 0.85

const spawnHorde = (world: World, horde: HordeItem) => {
  const { level } = world
  const { hp, radius } = ZOMBIES[horde.kind]
  const width = (horde.lane === undefined ? laneWidth(level) * level.lanes : laneWidth(level)) - 1
  const centre = horde.lane === undefined ? 0 : laneCentre(level, horde.lane)
  const gap = Math.max(0.8, radius * 2.1)
  const columns = Math.max(1, Math.floor(width / gap) + 1)
  for (let index = 0; index < horde.count; index++) {
    const row = Math.floor(index / columns)
    const inRow = Math.min(columns, horde.count - row * columns)
    const place = ((index % columns) - (inRow - 1) / 2) * gap
    const x = centre + place + between(world.random, -0.18, 0.18)
    world.zombies.push({
      id: world.nextId++,
      kind: horde.kind,
      x,
      z: horde.at + row * Math.max(ROW_GAP, gap) + between(world.random, -0.2, 0.2),
      hp: hp * horde.tough,
      tough: horde.tough,
      aim: between(world.random, -0.7, 0.7),
      timer: between(world.random, 0.3, 2),
      awake: false,
      burst: null,
    })
  }
}

const populate = (world: World, from: number) => {
  for (const item of world.level.items) {
    if (item.type === 'divider' || item.at < from) continue
    if (item.type === 'horde') spawnHorde(world, item)
    if (item.type === 'trap') world.traps.push({ id: world.nextId++, kind: item.kind, x: item.x, z: item.at })
    if (item.type === 'roadblock') world.roadblocks.push({ id: world.nextId++, z: item.at, hp: item.hp, full: item.hp })
    if (item.type === 'crate') {
      world.crates.push({
        id: world.nextId++,
        x: laneCentre(world.level, item.lane),
        z: item.at,
        hp: item.hp,
        full: item.hp,
        holds: item.vehicle ?? item.weapon!,
      })
    }
    if (item.type === 'gates') {
      const gates = item.gates.map(({ lane, op, value }) => {
        const signed = op === 'sub' ? -value : value
        return { id: world.nextId++, at: item.at, lane, op, value: signed, base: signed, charge: item.charge, received: 0 }
      })
      world.rows.push({ at: item.at, gates })
    }
  }
  world.rows.sort((a, b) => a.at - b.at)
}

export const createWorld = (plan: Level, bonus: Bonus = NO_BONUS, seed = plan.id, from = 0, difficulty: DifficultyId = 'easy'): World => {
  const level = harden(plan, difficulty)
  const world: World = {
    level,
    bonus,
    force: DIFFICULTIES[difficulty].force,
    random: { seed: seed * 7919 },
    nextId: 1,
    time: 0,
    status: 'running',
    x: 0,
    z: from,
    half: SURVIVOR_SPACING,
    depth: SURVIVOR_SPACING,
    survivors: [],
    overflow: 0,
    weapon: 'pistol',
    cooldown: 0,
    volley: 0,
    bullets: [],
    zombies: [],
    rows: [],
    crates: [],
    pickups: [],
    spits: [],
    traps: [],
    roadblocks: [],
    vehicle: null,
    crashed: false,
    blows: [],
    boss: null,
    events: [],
  }
  populate(world, from)
  if (level.boss) {
    world.boss = { spec: level.boss, x: 0, z: level.length + BOSS_DISTANCE, hp: level.boss.hp, timer: 1.5, attacks: 0 }
  }
  recruit(world, level.start + bonus.survivors)
  for (let settling = 0; settling < 1 / STEP; settling++) arrange(world, corridorAt(level, 0, from, from))
  return world
}

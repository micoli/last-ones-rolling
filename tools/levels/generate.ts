import type { BossId, GateSpec, HintId, Level, WeaponId, ZombieId } from '../../src/content/types.ts'
import { between, pick, type Random, random } from '../../src/sim/random.ts'
import { applied, Builder, strengthOf } from './builder.ts'
import { type Place, placeOf, type Theme } from './cycles.ts'

const DEBUTS: [ZombieId, number][] = [
  ['walker', 1],
  ['runner', 11],
  ['brute', 21],
  ['bloater', 31],
  ['spitter', 41],
  ['gunner', 81],
]
const FIRST_TRAPS = 81
// Each of these levels shows its novelty from the start.
const LESSONS: Partial<Record<number, HintId>> = { 81: 'trap', 82: 'gunner', 101: 'vehicle', 102: 'roadblock' }
const SECOND_CAMPAIGN = 101
// Seconds between two attacks, then seconds of fire to bring it down.
const BOSS_RUNS: Partial<Record<number, [BossId, number, number]>> = {
  110: ['driller', 3.2, 16],
  120: ['crane', 3, 16],
  130: ['logger', 3.6, 17],
  140: ['sergeant', 3, 17],
  150: ['wrecker', 2.9, 17],
  160: ['driller', 3.1, 18],
  170: ['crane', 2.7, 19],
  180: ['logger', 3.3, 19],
  190: ['sergeant', 2.6, 20],
  200: ['wrecker', 2.7, 21],
}
const ARMOURY: [WeaponId, number][] = [
  ['smg', 1],
  ['shotgun', 6],
  ['flamethrower', 12],
  ['minigun', 22],
  ['rocket', 32],
]

const chance = (luck: Random, share: number) => random(luck) < share

const shuffledLanes = (luck: Random, lanes: number) => {
  const order = Array.from({ length: lanes }, (_, lane) => lane)
  for (let index = lanes - 1; index > 0; index--) {
    const other = Math.floor(random(luck) * (index + 1))
    ;[order[index], order[other]] = [order[other]!, order[index]!]
  }
  return order
}

const growing = (luck: Random, lane: number, count: number, growth: number): GateSpec => {
  if (growth >= 2.6 && count < 45) return { lane, op: 'mul', value: 3 }
  if (growth >= 1.6 && chance(luck, 0.7)) return { lane, op: 'mul', value: 2 }
  return { lane, op: 'add', value: Math.max(2, Math.round(count * (Math.min(growth, 3) - 1))) }
}

// Always worse than the best gate, sometimes only by a little.
const decoy = (luck: Random, lane: number, count: number, best: GateSpec): GateSpec => {
  const reached = applied(count, best.op, best.value)
  const roll = random(luck)
  if (roll < 0.45) return { lane, op: 'add', value: Math.max(1, Math.round((reached - count) * between(luck, 0.3, 0.75))) }
  if (roll < 0.8) return { lane, op: 'sub', value: Math.max(1, Math.round(count * between(luck, 0.2, 0.5))) }
  return { lane, op: 'div', value: 2 }
}

const crowd = (builder: Builder, luck: Random, share = 1) => Math.min(140, (6 + builder.count * between(luck, 0.8, 1.25)) * share)

const armsFor = (level: number, current: WeaponId) =>
  ARMOURY.filter(([weapon, debut]) => debut <= level && weapon !== current).map(([weapon]) => weapon)

const byStrength = (a: WeaponId, b: WeaponId) => strengthOf(b) - strengthOf(a)

const addHorde = (builder: Builder, luck: Random, level: number, weight: number, imposed?: ZombieId, theme?: Theme) => {
  const known = DEBUTS.filter(([, debut]) => debut <= level).map(([kind]) => kind)
  // A newcomer shows up often in the ten levels that introduce it.
  const latest = known.at(-1)!
  const usual = () => (chance(luck, level > 100 ? 0.15 : 0.35) ? latest : pick(luck, known))
  const kind = imposed ?? (theme ? pick(luck, favoured(luck, known, theme.zombies)) : usual())
  const count = crowd(builder, luck, theme?.crowd)
  if (kind === 'walker') builder.horde('walker', count, 1.15 * weight)
  if (kind === 'runner') builder.horde('runner', count * 0.7, 0.85 * weight)
  if (kind === 'brute') {
    builder.horde('brute', Math.max(1, count / 9), 0.8 * weight)
    builder.walk(2).horde('walker', count * 0.4, 0.35 * weight)
  }
  if (kind === 'bloater') {
    builder.horde('bloater', Math.max(2, count / 10), 0.35 * weight)
    builder.walk(1).horde('walker', count * 0.8, 0.85 * weight)
  }
  if (kind === 'spitter') {
    builder.horde('walker', count * 0.6, 0.7 * weight)
    builder.walk(5).horde('spitter', Math.max(2, count / 9), 0.4 * weight)
  }
  if (kind === 'gunner') {
    builder.horde('walker', count * 0.6, 0.75 * weight)
    builder.walk(5).horde('gunner', Math.min(10, Math.max(2, count / 11)), 0.3 * weight)
  }
}

const addChoice = (builder: Builder, luck: Random, growth: number) => {
  const { lanes } = builder.plan
  const [bestLane, ...others] = shuffledLanes(luck, lanes)
  const best = growing(luck, bestLane!, builder.count, growth)
  builder.gates(best, ...others.filter(() => chance(luck, 0.85)).map((lane) => decoy(luck, lane, builder.count, best)))
}

// Most of the time, only what the theme of the ten favours.
const favoured = <T>(luck: Random, all: T[], liked: T[] | undefined) => {
  if (!liked) return all
  const kept = all.filter((one) => liked.includes(one))
  return kept.length > 0 && chance(luck, 0.65) ? kept : all
}

const addArmoury = (builder: Builder, luck: Random, level: number, theme?: Theme) => {
  const arms = armsFor(level, builder.weapon)
  const [first, second] = shuffledLanes(luck, builder.plan.lanes)
  const weapon = pick(luck, favoured(luck, arms, theme?.arms))
  builder.crate(weapon, first!, between(luck, 1.1, 1.7))
  const rest = arms.filter((candidate) => candidate !== weapon)
  if (rest.length > 0 && chance(luck, 0.45)) builder.crate(pick(luck, rest), second!, between(luck, 1.1, 1.7))
  if (strengthOf(weapon) > strengthOf(builder.weapon)) builder.take(weapon)
}

// A wall, small gates in a row on one side, a weapon behind zombies on the other.
const addFork = (builder: Builder, luck: Random, level: number, growth: number) => {
  const { lanes } = builder.plan
  const [calm, wild, third] = shuffledLanes(luck, lanes)
  const rows = 3 + Math.floor(random(luck) * 3)
  const before = builder.count
  for (let wall = 0; wall < lanes - 1; wall++) builder.divider(wall, rows * 8 + 8, 7)
  const weapon = armsFor(level, builder.weapon).sort(byStrength)[0]!
  const small = Math.max(1, Math.round((before * (Math.min(growth, 2.2) - 1)) / rows))
  builder.horde('walker', crowd(builder, luck, 0.35), 0.5, wild)
  for (let row = 0; row < rows; row++) {
    const gates: GateSpec[] = [{ lane: calm!, op: 'add', value: small }]
    if (third !== undefined && row === 1) gates.push({ lane: third, op: chance(luck, 0.5) ? 'sub' : 'div', value: 2 })
    if (row === rows - 1) gates.push({ lane: wild!, op: 'add', value: Math.max(2, small * 2) })
    if (row === 1) builder.crate(weapon, wild!, 1.2)
    const [first, ...others] = gates
    builder.gates(first!, ...others)
    builder.walk(8)
  }
}

const PLACES = [-3, 0, 3]

// Always leaves a third of the road free.
const addTraps = (builder: Builder, luck: Random, back: number) => {
  const free = pick(luck, PLACES)
  const held = PLACES.filter((place) => place !== free)
  for (const place of chance(luck, 0.5) ? held : [pick(luck, held)]) {
    if (chance(luck, 0.6)) builder.trap('spikes', place, back)
    else builder.trap('mine', place - 0.7, back).trap('mine', place + 0.7, back)
  }
}

const bossRun = ({ boss, progress }: Place): [BossId, number, number] | undefined =>
  boss && [boss.kind, Math.round((3.4 - 0.7 * progress) * 10) / 10, Math.round(16 + 5 * progress)]

export const generate = (id: number, seed: number, threat: number): Level => {
  const luck: Random = { seed: id * 1000 + seed }
  const place = placeOf(id)
  const theme = place?.theme
  // A cycle starts with shorter levels and smaller squads than the one before ends with.
  const progress = place ? 0.45 + 0.55 * place.progress : Math.min(1, (id - 1) / 99)
  const boss = place ? bossRun(place) : BOSS_RUNS[id]
  const second = id >= SECOND_CAMPAIGN
  const lanes = id >= 25 && chance(luck, theme?.threeLanes ?? 0.4) ? 3 : 2
  const start = 4 + Math.floor(random(luck) * 4 + progress * 4)
  const hint = LESSONS[id]
  const builder = new Builder({ id, lanes, start, threat, ...(hint && { hint }) })
  const length = 175 + 215 * progress
  const goal = 35 + 125 * progress
  const beats = Math.max(3, Math.round((length - 40) / 50) - (second ? 1 : 0) - (boss ? 3 : 0))
  for (let beat = 0; beat < beats; beat++) {
    const growth = Math.max(1.15, (goal / builder.count) ** (1 / (beats - beat)))
    const armed = beat > 0 || id > 12
    if (id > 5 && chance(luck, theme?.fork ?? 0.3)) addFork(builder, luck, id, growth)
    else {
      addChoice(builder, luck, growth)
      if (armed && chance(luck, 0.5)) {
        builder.walk(19)
        if (second && chance(luck, theme?.truck ?? 0.35)) builder.crate('truck', Math.floor(random(luck) * lanes), 1.3)
        else addArmoury(builder, luck, id, theme)
      }
    }
    if (hint === 'vehicle' && beat === 0) builder.walk(19).crate('truck', 0, 1.1)
    builder.walk(25)
    addHorde(builder, luck, id, 0.85 + (0.3 * beat) / beats, hint === 'gunner' && beat === 0 ? hint : undefined, theme)
    builder.walk(22)
    if (second && ((hint === 'roadblock' && beat === 0) || chance(luck, theme?.roadblock ?? 0.32))) {
      builder.walk(12).roadblock().walk(16)
      continue
    }
    if (id >= FIRST_TRAPS && ((hint === 'trap' && beat === 0) || chance(luck, theme?.trap ?? 0.55))) addTraps(builder, luck, 11)
  }
  if (!boss) return builder.walk(4).finish()
  const [kind, pace, seconds] = boss
  return builder.walk(8).finish({ kind, pace, seconds, reinforced: place?.boss?.reinforced ?? id > 150 })
}

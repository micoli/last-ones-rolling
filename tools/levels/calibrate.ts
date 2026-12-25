import { idleWins, play } from '../../src/bots/play.ts'
import { createPlayer } from '../../src/bots/player.ts'
import { CLUMSY, STEADY } from '../../src/bots/profile.ts'
import { triesToWin } from '../../src/bots/prove.ts'
import { DIFFICULTY_IDS } from '../../src/content/difficulty.ts'
import { LEVEL_COUNT } from '../../src/content/rules.ts'
import type { Level } from '../../src/content/types.ts'
import { createWorld } from '../../src/sim/create.ts'
import { step } from '../../src/sim/step.ts'
import { AUTHORED } from './authored.ts'
import { strengthOf } from './builder.ts'
import { generate } from './generate.ts'

const RUNS = 40
const HALVINGS = 7
const DRAFTS = 10
// Past the first lessons, staying in one lane must not be enough.
const LESSONS = 6
const IDLE_COST = 0.2
const STEADY_SEEDS = [1, 2, 3]
const MAX_SECONDS = 100
const BOSS_THREATS = [1, 1.4, 0.7, 2, 0.5, 2.8, 0.35, 4]
const BOSS_SHARES = [0.2, 0.35, 0.5, 0.65]

// What a careful player should at least bring home, so that the stars mean something.
const leastHome = (id: number) => (id % 10 === 0 ? 8 + id / 10 : Math.min(25, 5 + id))

export const expectedWins = (id: number) => {
  const slope = 1 - 0.78 * ((id - 1) / (LEVEL_COUNT - 1))
  return Math.max(0.12, id % 10 === 0 ? slope - 0.12 : slope)
}

export const clumsyWins = (level: Level, runs = RUNS) => {
  let wins = 0
  for (let seed = 1; seed <= runs; seed++) if (play(level, CLUMSY, seed).won) wins++
  return wins / runs
}

const steadyScore = (level: Level) => {
  const results = STEADY_SEEDS.map((seed) => play(level, STEADY, seed))
  const least = Math.min(...results.map((result) => result.survivors))
  return results.every((result) => result.won && result.seconds < MAX_SECONDS) && least >= leastHome(level.id) ? least : 0
}

// Gives the boss the hit points that the squad of a careful player shoots down in the seconds asked for.
const measureBoss = (level: Level): Level => {
  const boss = level.boss!
  const arrivals = STEADY_SEEDS.map((seed) => {
    const world = createWorld(level)
    const player = createPlayer(STEADY, seed)
    while (world.status === 'running' && world.z < level.length) step(world, player.steer(world))
    return world.survivors.length * strengthOf(world.weapon)
  })
  return { ...level, boss: { ...boss, hp: Math.max(20, Math.round(Math.min(...arrivals) * boss.hp)) } }
}

interface Draft {
  level: Level
  miss: number
  wins: number
}

const judge = (level: Level, expected: number): Draft | null => {
  const survivors = steadyScore(level)
  if (survivors === 0) return null
  const wins = clumsyWins(level)
  const stars: Level['stars'] = [Math.max(1, Math.ceil(survivors * 0.45)), Math.max(2, Math.ceil(survivors * 0.85))]
  const idle = level.id > LESSONS ? idleWins(level) * IDLE_COST : 0
  return { level: { ...level, stars }, miss: Math.abs(wins - expected) + idle, wins }
}

const closest = (best: Draft | null, draft: Draft | null) => (draft && (!best || draft.miss < best.miss) ? draft : best)

// Looks for the threat that gives the clumsy player the wins expected at this point of the campaign.
const tune = (build: (threat: number) => Level, expected: number): Draft | null => {
  let low = 0.1
  let high = 6
  let best: Draft | null = null
  for (let halving = 0; halving < HALVINGS; halving++) {
    const threat = Math.sqrt(low * high)
    const draft = judge(build(threat), expected)
    best = closest(best, draft)
    if (!draft || draft.wins < expected) high = threat
    else low = threat
  }
  return best
}

// A boss adds the strength of its blows, and more threat no longer always means fewer wins: every pair is tried.
const tuneBoss = (build: (threat: number) => Level, expected: number): Draft | null => {
  let best: Draft | null = null
  for (const threat of BOSS_THREATS) {
    const level = measureBoss(build(threat))
    for (const share of BOSS_SHARES) {
      best = closest(best, judge({ ...level, boss: { ...level.boss!, share } }, expected))
      if (best && best.miss <= 0.03) return best
    }
  }
  return best
}

const winnableAnywhere = ({ level }: Draft) => DIFFICULTY_IDS.every((difficulty) => triesToWin(level, difficulty) !== null)

export const calibrate = (id: number): Draft => {
  const expected = expectedWins(id)
  const author = AUTHORED[id]
  if (author && id % 10 === 0) {
    const draft = tuneBoss(author, expected)
    if (draft) return draft
    throw new Error(`Level ${id} cannot be won`)
  }
  let best: Draft | null = null
  for (let seed = 1; seed <= (author ? 1 : DRAFTS * 3); seed++) {
    const draft = tune(author ?? ((threat) => generate(id, seed, threat)), expected)
    if (draft && (!best || draft.miss < best.miss) && winnableAnywhere(draft)) best = draft
    if (best && (best.miss <= 0.05 || seed >= DRAFTS)) break
  }
  if (!best) throw new Error(`Level ${id} cannot be won`)
  return best
}

import { describe, expect, it } from 'vitest'
import { idleWins, play } from '../bots/play.ts'
import { CLUMSY, STEADY } from '../bots/profile.ts'
import { levelAt } from './levels.ts'
import { LEVEL_COUNT } from './rules.ts'
import { levelSchema } from './schema.ts'

const IDS = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1)
const TENS = Array.from({ length: LEVEL_COUNT / 10 }, (_, index) => index)

it.each(IDS)('level %i follows the format', (id) => {
  const level = levelAt(id)
  expect(levelSchema.parse(level)).toEqual(level)
  expect(level.id).toBe(id)
  expect(level.boss !== undefined).toBe(id % 10 === 0)
})

it.each(IDS)('level %i is won by a careful player without upgrades', (id) => {
  const result = play(levelAt(id), STEADY)
  expect(result.won).toBe(true)
  expect(result.seconds).toBeLessThan(105)
})

describe('difficulty', () => {
  it('asks the player to steer, past the first quarter', () => {
    const free = IDS.slice(24).filter((id) => idleWins(levelAt(id)) > 0)
    expect(free).toEqual([])
  }, 60_000)

  const RUNS = 5
  const winsOfTen = (ten: number) => {
    let wins = 0
    for (const id of IDS.slice(ten * 10, ten * 10 + 10)) {
      for (let seed = 101; seed < 101 + RUNS; seed++) if (play(levelAt(id), CLUMSY, seed).won) wins++
    }
    return wins / (10 * RUNS)
  }

  it('rises along the campaign for a clumsy player', { timeout: 120_000 }, () => {
    const wins = TENS.map(winsOfTen)
    expect(wins[0]).toBeGreaterThan(0.85)
    expect(wins.at(-1)).toBeLessThan(0.45)
    for (const ten of TENS.slice(2)) expect(wins[ten]!).toBeLessThan(wins[ten - 2]! + 0.1)
  })
})

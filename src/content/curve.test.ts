import { describe, expect, it } from 'vitest'
import { idleWins, play } from '../bots/play.ts'
import { CLUMSY } from '../bots/profile.ts'
import { loadLevel } from './levels.ts'
import { SAMPLED_LEVELS } from './samples.ts'

const TENS = Array.from({ length: 20 }, (_, index) => index)
// The first, a middle and the last cycle.
const CYCLES = [20, 120, 220]

describe('difficulty', () => {
  it('asks the player to steer, past the first quarter', async () => {
    const levels = await Promise.all(SAMPLED_LEVELS.slice(24).map(loadLevel))
    const free = levels.filter((level) => idleWins(level) > 0).map(({ id }) => id)
    expect(free).toEqual([])
  }, 120_000)

  const RUNS = 5
  // Two tens alone need more runs than a whole curve: with five, luck moves them by a fifth.
  const CYCLE_RUNS = 20
  const winsOfTen = async (ten: number, runs = RUNS) => {
    let wins = 0
    for (let id = ten * 10 + 1; id <= ten * 10 + 10; id++) {
      const level = await loadLevel(id)
      // Never the same seeds twice: a lucky one would be lucky at every level.
      for (let run = 0; run < runs; run++) if (play(level, CLUMSY, id * 100 + run).won) wins++
    }
    return wins / (10 * runs)
  }

  it('rises along the campaign for a clumsy player', { timeout: 120_000 }, async () => {
    const wins: number[] = []
    for (const ten of TENS) wins.push(await winsOfTen(ten))
    const [first, second] = [wins.slice(0, 10), wins.slice(10)]
    expect(first[0]).toBeGreaterThan(0.85)
    expect(first.at(-1)).toBeLessThan(0.45)
    expect(second[0]).toBeGreaterThan(0.4)
    expect(second.at(-1)).toBeLessThan(0.35)
    for (const half of [first, second]) {
      for (let ten = 2; ten < half.length; ten++) expect(half[ten]!).toBeLessThan(half[ten - 2]! + 0.15)
    }
  })

  it.each(CYCLES)('starts over, then rises again, in the cycle that begins at the ten %i', { timeout: 120_000 }, async (ten) => {
    const [first, last] = [await winsOfTen(ten, CYCLE_RUNS), await winsOfTen(ten + 9, CYCLE_RUNS)]
    expect(first).toBeGreaterThan(0.4)
    expect(last).toBeLessThan(0.35)
  })
})

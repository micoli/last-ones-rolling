import { describe, expect, it } from 'vitest'
import { idleWins, play } from '../bots/play.ts'
import { CLUMSY } from '../bots/profile.ts'
import { levelAt } from './levels.ts'
import { LEVEL_COUNT } from './rules.ts'

const IDS = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1)
const TENS = Array.from({ length: LEVEL_COUNT / 10 }, (_, index) => index)

describe('difficulty', () => {
  it('asks the player to steer, past the first quarter', () => {
    const free = IDS.slice(24).filter((id) => idleWins(levelAt(id)) > 0)
    expect(free).toEqual([])
  }, 60_000)

  const RUNS = 5
  const winsOfTen = (ten: number) => {
    let wins = 0
    for (const id of IDS.slice(ten * 10, ten * 10 + 10)) {
      // Never the same seeds twice: a lucky one would be lucky at every level.
      for (let run = 0; run < RUNS; run++) if (play(levelAt(id), CLUMSY, id * 100 + run).won) wins++
    }
    return wins / (10 * RUNS)
  }

  it('rises along the campaign for a clumsy player', { timeout: 120_000 }, () => {
    const wins = TENS.map(winsOfTen)
    const [first, second] = [wins.slice(0, 10), wins.slice(10)]
    expect(first[0]).toBeGreaterThan(0.85)
    expect(first.at(-1)).toBeLessThan(0.45)
    expect(second[0]).toBeGreaterThan(0.4)
    expect(second.at(-1)).toBeLessThan(0.35)
    for (const half of [first, second]) {
      for (let ten = 2; ten < half.length; ten++) expect(half[ten]!).toBeLessThan(half[ten - 2]! + 0.15)
    }
  })
})

import { expect, it } from 'vitest'
import { triesToWin } from '../../bots/prove.ts'
import type { DifficultyId } from '../difficulty.ts'
import { levelAt } from '../levels.ts'
import { LEVEL_COUNT } from '../rules.ts'

const IDS = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1)

// One file for each difficulty: test files run at the same time, not the tests within them.
export const checkEveryLevel = (difficulty: DifficultyId) =>
  it.each(IDS)(`level %i can be won at the ${difficulty} difficulty with every upgrade`, { timeout: 30_000 }, (id) => {
    expect(triesToWin(levelAt(id), difficulty)).not.toBeNull()
  })

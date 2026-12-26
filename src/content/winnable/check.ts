import { expect, it } from 'vitest'
import { triesToWin } from '../../bots/prove.ts'
import type { DifficultyId } from '../difficulty.ts'
import { loadLevel } from '../levels.ts'
import { SAMPLED_LEVELS } from '../samples.ts'

// One file for each difficulty: test files run at the same time, not the tests within them.
export const checkEveryLevel = (difficulty: DifficultyId) =>
  it.each(SAMPLED_LEVELS)(`level %i can be won at the ${difficulty} difficulty with every upgrade`, { timeout: 30_000 }, async (id) => {
    expect(triesToWin(await loadLevel(id), difficulty)).not.toBeNull()
  })

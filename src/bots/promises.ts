import { DIFFICULTY_IDS } from '../content/difficulty.ts'
import type { Level } from '../content/types.ts'
import { idleWins, play } from './play.ts'
import { STEADY } from './profile.ts'
import { triesToWin } from './prove.ts'

const MAX_SECONDS = 105
// The first quarter of the first campaign forgives those who do not steer.
const FORGIVING = 24

// What every level owes the player, and this one does not keep.
export const brokenPromises = (level: Level): string[] => {
  const steady = play(level, STEADY)
  const broken: string[] = []
  if (!steady.won) broken.push('a careful player loses without upgrades')
  if (steady.seconds >= MAX_SECONDS) broken.push(`it lasts ${Math.round(steady.seconds)} seconds`)
  if (level.id > FORGIVING && idleWins(level) > 0) broken.push('it is won without steering')
  for (const difficulty of DIFFICULTY_IDS) {
    if (difficulty !== 'easy' && triesToWin(level, difficulty) === null) broken.push(`it cannot be won at the ${difficulty} difficulty`)
  }
  return broken
}

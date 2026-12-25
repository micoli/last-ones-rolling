import type { DifficultyId } from '../content/difficulty.ts'
import type { Level } from '../content/types.ts'
import { bonusOf, UPGRADE_STEPS } from '../content/upgrades.ts'
import { play } from './play.ts'
import { EXPLORER } from './profile.ts'

export const MOST_TRIES = 60
const FULL = bonusOf({ survivors: UPGRADE_STEPS, damage: UPGRADE_STEPS, rate: UPGRADE_STEPS, coins: UPGRADE_STEPS })

// Proves that a level can be won with every upgrade, or gives up.
export const triesToWin = (level: Level, difficulty: DifficultyId) => {
  for (let seed = 1; seed <= MOST_TRIES; seed++) if (play(level, EXPLORER, seed, FULL, difficulty).won) return seed
  return null
}

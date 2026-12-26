import { DIFFICULTIES, type DifficultyId } from '../content/difficulty.ts'
import type { Level } from '../content/types.ts'
import { coinFactor, type Upgrades } from '../content/upgrades.ts'

const AGAIN = 0.25
const LOSS = 0.4

// Later levels are no harder than the two hundredth, and must not flood the workshop with coins.
const BEST_PAID = 200

export const payout = (id: number) => 50 + 3 * Math.min(BEST_PAID, id)

export interface Outcome {
  won: boolean
  survivors: number
  // Share of the route covered.
  share: number
  overflow: number
  // Lost against a roadblock, with survivors left.
  crashed?: boolean
}

export const starsFor = (level: Pick<Level, 'stars'>, outcome: Pick<Outcome, 'won' | 'survivors'>) => {
  if (!outcome.won) return 0
  const [two, three] = level.stars
  if (outcome.survivors >= three) return 3
  return outcome.survivors >= two ? 2 : 1
}

export const coinsFor = (id: number, outcome: Outcome, wonBefore: boolean, upgrades: Upgrades, difficulty: DifficultyId = 'easy') => {
  const reached = outcome.won ? 1 : outcome.share * LOSS
  const base = payout(id) * reached * (wonBefore ? AGAIN : 1)
  // A loss pays the same everywhere, or losing at the hardest would beat winning at the easiest.
  const pay = outcome.won ? DIFFICULTIES[difficulty].pay : 1
  return Math.round((base + outcome.overflow * (wonBefore ? AGAIN : 1)) * pay * coinFactor(upgrades))
}

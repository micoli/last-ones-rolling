import { LEVEL_COUNT } from './rules.ts'

const FIRST_CAMPAIGNS = 200
// A prime step, so that the sample meets every place of a cycle and bosses as well.
const STEP = 23

export const ALL_LEVELS = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1)

// Simulating every level takes minutes: `npm run prove` does it, the tests keep to these.
export const SAMPLED_LEVELS = ALL_LEVELS.filter((id) => id <= FIRST_CAMPAIGNS || id % STEP === 0 || id === LEVEL_COUNT)

import type { DifficultyId } from '../content/difficulty.ts'
import { sentry } from './instrument.ts'

type LevelMetric = 'level.started' | 'level.won'

export const countLevel = async (metric: LevelMetric, level: number, difficulty: DifficultyId) => {
  const loaded = await sentry
  loaded?.metrics.count(metric, 1, { attributes: { level, difficulty } })
}

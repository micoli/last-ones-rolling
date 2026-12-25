import type { HordeItem, Level } from './types.ts'

export const DIFFICULTY_IDS = ['easy', 'medium', 'hard', 'inferno'] as const
export type DifficultyId = (typeof DIFFICULTY_IDS)[number]

interface DifficultyRules {
  // Multiplies the hit points, the numbers and the kills of zombies and bosses.
  force: number
  // Multiplies the coins of a win.
  pay: number
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyRules> = {
  easy: { force: 1, pay: 1 },
  medium: { force: 1.15, pay: 1.5 },
  hard: { force: 1.3, pay: 2 },
  inferno: { force: 1.5, pay: 3 },
}

// What a phone still draws at full speed, and the metres of route it sees at once.
const MOST_ZOMBIES = 300
const SIGHT = 80
const MOST_IN_HORDE = 160

const harderHorde = (horde: HordeItem, hordes: HordeItem[], force: number): HordeItem => {
  const around = hordes.filter(({ at }) => Math.abs(at - horde.at) < SIGHT).reduce((total, { count }) => total + count, 0)
  const growth = Math.max(1, Math.min(force, MOST_ZOMBIES / around, MOST_IN_HORDE / horde.count))
  const count = Math.round(horde.count * growth)
  // Zombies that do not fit leave their hit points to the others.
  return { ...horde, count, tough: (horde.tough * force * force * horde.count) / count }
}

export const harden = (level: Level, difficulty: DifficultyId): Level => {
  const { force } = DIFFICULTIES[difficulty]
  if (force === 1) return level
  const hordes = level.items.filter((item) => item.type === 'horde')
  return {
    ...level,
    items: level.items.map((item) => (item.type === 'horde' ? harderHorde(item, hordes, force) : item)),
    ...(level.boss && { boss: { ...level.boss, hp: Math.round(level.boss.hp * force), share: Math.min(0.85, level.boss.share * force) } }),
  }
}

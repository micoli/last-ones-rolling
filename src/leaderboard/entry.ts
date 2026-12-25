import { DIFFICULTY_IDS, type DifficultyId } from '../content/difficulty.ts'
import { LEVEL_COUNT } from '../content/rules.ts'

export const NAME_LENGTH = 16

export type Standing = { stars: number; level: number }
export type Standings = Record<DifficultyId, Standing>

export type Claim = {
  // Public key of the player, which also identifies them.
  id: string
  name: string
  standings: Standings
  // The newest entry of a player replaces the others.
  at: number
}

export type Entry = Claim & { signature: string }

export const cleanName = (name: string) =>
  name
    .replace(/\s+/g, ' ')
    .replace(/\p{C}/gu, '')
    .trim()
    .slice(0, NAME_LENGTH)
    .replace(/\p{Cs}/gu, '')
    .trim()

const mapDifficulties = (standing: (id: DifficultyId) => Standing): Standings => ({
  easy: standing('easy'),
  medium: standing('medium'),
  hard: standing('hard'),
  inferno: standing('inferno'),
})

export const standingsOf = (stars: Record<DifficultyId, number[]>): Standings =>
  mapDifficulties((id) => ({ stars: stars[id].reduce((total, count) => total + count, 0), level: stars[id].length }))

export const sameStandings = (one: Standings, other: Standings) =>
  DIFFICULTY_IDS.every((id) => one[id].stars === other[id].stars && one[id].level === other[id].level)

const isStanding = (value: unknown): value is Standing => {
  const { stars, level } = Object(value)
  return Number.isInteger(stars) && Number.isInteger(level) && level >= 0 && level <= LEVEL_COUNT && stars >= level && stars <= 3 * level
}

// Entries come from other players: whatever is not expected is left out.
export const parseEntry = (value: unknown): Entry | null => {
  const { id, name, standings, at, signature } = Object(value)
  if (typeof id !== 'string' || id.length > 100 || typeof signature !== 'string' || signature.length > 100) return null
  if (typeof name !== 'string' || !name || cleanName(name) !== name || !Number.isSafeInteger(at)) return null
  const given = Object(standings)
  if (!DIFFICULTY_IDS.every((difficulty) => isStanding(given[difficulty]))) return null
  const kept = mapDifficulties((difficulty) => ({ stars: given[difficulty].stars, level: given[difficulty].level }))
  return { id, name, standings: kept, at, signature }
}

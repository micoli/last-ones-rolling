import { DIFFICULTY_IDS, type DifficultyId } from '../content/difficulty.ts'
import type { Entry } from './entry.ts'

export const RANKED = 100

export type Entries = Record<string, Entry>

// The id settles the ties, so that every device keeps the same players.
export const rank = (entries: Entries, difficulty: DifficultyId) =>
  Object.values(entries)
    .filter(({ standings }) => standings[difficulty].stars > 0)
    .sort((one, other) => {
      const [a, b] = [one.standings[difficulty], other.standings[difficulty]]
      return b.stars - a.stars || b.level - a.level || (one.id < other.id ? -1 : 1)
    })

// The best players, followed by the player of this device when they rank further down.
export const shortlist = (entries: Entries, difficulty: DifficultyId, selfId: string | null, most: number) =>
  rank(entries, difficulty)
    .map((entry, index) => ({ entry, place: index + 1, self: entry.id === selfId }))
    .filter(({ place, self }) => place <= most || self)

export const isNewer = (entries: Entries, { id, at }: Pick<Entry, 'id' | 'at'>) => at > (entries[id]?.at ?? Number.NEGATIVE_INFINITY)

// Keeps the best players of each difficulty, and always the player of this device.
export const merge = (entries: Entries, received: Entry[], selfId: string | null): Entries => {
  const all = { ...entries }
  for (const entry of received) if (isNewer(all, entry)) all[entry.id] = entry
  const kept: Entries = {}
  for (const difficulty of DIFFICULTY_IDS) for (const entry of rank(all, difficulty).slice(0, RANKED)) kept[entry.id] = entry
  if (selfId && all[selfId]) kept[selfId] = all[selfId]
  return kept
}

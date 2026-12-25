import { create } from 'zustand'
import { DIFFICULTY_IDS } from '../content/difficulty.ts'
import { type Entry, parseEntry } from './entry.ts'
import { type Entries, isNewer, merge, RANKED } from './ranking.ts'
import { isGenuine } from './signature.ts'

const KEY = 'last-ones-rolling.ranking'
const MOST_RECEIVED = RANKED * DIFFICULTY_IDS.length + 1

interface Leaderboard {
  entries: Entries
  selfId: string | null
}

const load = (): Leaderboard => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    const entries = (Array.isArray(stored) ? stored : []).map(parseEntry).filter((entry) => entry !== null)
    return { entries: merge({}, entries, null), selfId: null }
  } catch {
    return { entries: {}, selfId: null }
  }
}

export const useLeaderboard = create<Leaderboard>(load)

useLeaderboard.subscribe(({ entries }, before) => {
  if (entries === before.entries) return
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.values(entries)))
  } catch {
    // Without storage the ranking only lasts for this visit.
  }
})

export const keep = (received: Entry[]) => useLeaderboard.setState(({ entries, selfId }) => ({ entries: merge(entries, received, selfId) }))

export const receive = async (message: unknown) => {
  if (!Array.isArray(message)) return
  const { entries } = useLeaderboard.getState()
  const news = message
    .slice(0, MOST_RECEIVED)
    .map(parseEntry)
    .filter((entry) => entry !== null)
    .filter((entry) => isNewer(entries, entry))
  const genuine = await Promise.all(news.map(isGenuine))
  const kept = news.filter((_, place) => genuine[place])
  if (kept.length > 0) keep(kept)
}

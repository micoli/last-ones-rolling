import { create } from 'zustand'

const KEY = 'last-ones-rolling.leaderboard'

export interface LeaderboardPreferences {
  joined: boolean
  name: string
}

const load = (): LeaderboardPreferences => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return { joined: stored?.joined === true, name: typeof stored?.name === 'string' ? stored.name : '' }
  } catch {
    return { joined: false, name: '' }
  }
}

export const useLeaderboardPreferences = create<LeaderboardPreferences>(load)

useLeaderboardPreferences.subscribe((preferences) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(preferences))
  } catch {
    // Without storage the choice only lasts for this visit.
  }
})

import { create } from 'zustand'
import { playSound } from '../audio/player.ts'
import type { Session } from '../play/session.ts'

export type Screen = 'home' | 'levels' | 'workshop' | 'options' | 'leaderboard' | 'play'

interface Navigation {
  screen: Screen
  level: number
  // Changes at each new try of the same level.
  attempt: number
  from: number
  piloted: boolean
  session: Session | null
  // The level could not be loaded.
  missing: boolean
}

export const useNavigation = create<Navigation>(() => ({
  screen: 'home',
  level: 1,
  attempt: 0,
  from: 0,
  piloted: false,
  session: null,
  missing: false,
}))

export const goTo = (screen: Exclude<Screen, 'play'>) => {
  playSound('click')
  useNavigation.setState({ screen })
}

export const playLevel = (level: number, from = 0, piloted = false) => {
  playSound('click')
  useNavigation.setState(({ attempt }) => ({ screen: 'play', level, from, piloted, attempt: attempt + 1 }))
}

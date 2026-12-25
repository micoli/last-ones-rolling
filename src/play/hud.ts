import { create } from 'zustand'
import type { BossId, WeaponId } from '../content/types.ts'
import type { Outcome } from '../progress/rewards.ts'
import type { Reward } from '../progress/store.ts'

export interface Hud {
  phase: 'running' | 'paused' | 'countdown' | 'over'
  countdown: number
  survivors: number
  weapon: WeaponId
  // Per cent of the route covered, whole.
  progress: number
  boss: { kind: BossId; health: number } | null
  hint: boolean
  ending: { outcome: Outcome; reward: Reward } | null
}

export const IDLE: Hud = {
  phase: 'running',
  countdown: 0,
  survivors: 0,
  weapon: 'pistol',
  progress: 0,
  boss: null,
  hint: false,
  ending: null,
}

export const useHud = create<Hud>(() => IDLE)

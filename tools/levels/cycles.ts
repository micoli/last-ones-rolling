import { LEVEL_COUNT } from '../../src/content/rules.ts'
import type { BossId, WeaponId, ZombieId } from '../../src/content/types.ts'

// Past the two hand-tuned campaigns, every hundred levels is a cycle: it starts easier than the one before ends.
const FIRST_CYCLE = 201
const CYCLE = 100
const TEN = 10
// The levels left over lengthen the last cycle, so that the campaign ends at its hardest.
const LAST_CYCLE = Math.floor((LEVEL_COUNT - FIRST_CYCLE + 1) / CYCLE) - 1

export interface Theme {
  // Zombies met most of the time, and weapons most crates hold.
  zombies: ZombieId[]
  arms: WeaponId[]
  // Chances, from 0 to 1.
  threeLanes: number
  fork: number
  trap: number
  roadblock: number
  truck: number
  // Multiplies the number of zombies.
  crowd: number
}

const PLAIN: Theme = { zombies: ['walker'], arms: ['smg'], threeLanes: 0.4, fork: 0.3, trap: 0.4, roadblock: 0.25, truck: 0.25, crowd: 1 }

// Each ten has its own, and an odd number of them keeps a theme from always meeting the same setting and boss.
export const THEMES: Theme[] = [
  { ...PLAIN, zombies: ['runner'], arms: ['shotgun', 'flamethrower'], threeLanes: 0.7, crowd: 1.1 },
  { ...PLAIN, zombies: ['brute'], arms: ['minigun', 'rocket'], fork: 0.4, crowd: 0.9 },
  { ...PLAIN, zombies: ['walker', 'runner'], arms: ['smg', 'pistol'], trap: 0.95, roadblock: 0.1 },
  { ...PLAIN, zombies: ['spitter'], arms: ['minigun', 'smg'], threeLanes: 0.1, truck: 0.1 },
  { ...PLAIN, zombies: ['walker', 'bloater'], arms: ['rocket'], fork: 0.1, crowd: 1.3 },
  { ...PLAIN, zombies: ['gunner'], arms: ['smg', 'rocket'], truck: 0.7, trap: 0.2 },
  { ...PLAIN, zombies: ['walker'], arms: ['shotgun', 'minigun'], fork: 0.85, threeLanes: 0.8 },
  { ...PLAIN, zombies: ['brute', 'walker'], arms: ['rocket', 'smg'], roadblock: 0.75, trap: 0.1 },
  { ...PLAIN, zombies: ['bloater'], arms: ['flamethrower', 'smg'], threeLanes: 0, trap: 0.6 },
  { ...PLAIN, zombies: ['runner', 'gunner'], arms: ['minigun'], trap: 0.7, truck: 0.5 },
  { ...PLAIN, zombies: ['spitter', 'brute'], arms: ['flamethrower', 'rocket'], threeLanes: 0.9, fork: 0.5 },
]

const BOSSES: BossId[] = ['towman', 'driller', 'boilerman', 'crane', 'anchor', 'logger', 'mole', 'sergeant', 'snowplough', 'wrecker']
// Bosses and themes start further along at each cycle, so that the same places never match.
const SHIFT = 3

export interface Place {
  theme: Theme
  // From 0 to 1 along the cycle.
  progress: number
  boss?: { kind: BossId; reinforced: boolean }
}

export const placeOf = (id: number): Place | null => {
  if (id < FIRST_CYCLE) return null
  const cycle = Math.min(LAST_CYCLE, Math.floor((id - FIRST_CYCLE) / CYCLE))
  const start = FIRST_CYCLE + cycle * CYCLE
  const within = id - start
  const length = cycle === LAST_CYCLE ? LEVEL_COUNT - start + 1 : CYCLE
  const ten = Math.floor(within / TEN)
  const theme = THEMES[(ten + cycle * SHIFT) % THEMES.length]!
  const place = { theme, progress: within / (length - 1) }
  if (id % TEN !== 0) return place
  return { ...place, boss: { kind: BOSSES[(ten + cycle * SHIFT) % BOSSES.length]!, reinforced: ten >= TEN / 2 } }
}

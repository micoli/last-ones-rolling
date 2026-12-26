import type { BossId, WeaponId, ZombieId } from './types.ts'

export const STEP = 1 / 60
export const LEVEL_COUNT = 2307
export const LEVELS_PER_PACK = 100
export const ROUTE_WIDTH = 9
export const MAX_SURVIVORS = 200
export const RUN_SPEED = 6
export const STEER_SPEED = 9
export const SURVIVOR_SPACING = 0.27
export const SURVIVOR_RADIUS = 0.3
export const CRATE_SIZE = 1.9
export const PICKUP_REACH = 1.3
export const MAX_SHOOTERS = 24
export const BULLET_SPEED = 34
export const WAKE_DISTANCE = 34
export const BOSS_DISTANCE = 10.5
export const FINISH_MARGIN = 12

export interface WeaponRules {
  damage: number
  // Volleys per second.
  rate: number
  range: number
  pellets: number
  // Sideways metres per metre covered, between two neighbouring pellets.
  spread: number
  pierce: boolean
  blast: number
}

export const WEAPONS: Record<WeaponId, WeaponRules> = {
  pistol: { damage: 1, rate: 2.5, range: 24, pellets: 1, spread: 0, pierce: false, blast: 0 },
  smg: { damage: 0.8, rate: 6, range: 24, pellets: 1, spread: 0.02, pierce: false, blast: 0 },
  shotgun: { damage: 1.5, rate: 1.9, range: 13, pellets: 3, spread: 0.13, pierce: false, blast: 0 },
  minigun: { damage: 0.9, rate: 10, range: 27, pellets: 1, spread: 0.015, pierce: false, blast: 0 },
  flamethrower: { damage: 0.75, rate: 7, range: 10, pellets: 1, spread: 0.06, pierce: true, blast: 0 },
  rocket: { damage: 3.6, rate: 1.2, range: 30, pellets: 1, spread: 0, pierce: false, blast: 1.9 },
}

export interface ZombieRules {
  hp: number
  speed: number
  // Sideways metres per second, when homing on the squad.
  drift: number
  kills: number
  radius: number
}

export const ZOMBIES: Record<ZombieId, ZombieRules> = {
  walker: { hp: 2, speed: 1.3, drift: 0.9, kills: 1, radius: 0.38 },
  runner: { hp: 1.2, speed: 5, drift: 2, kills: 1, radius: 0.35 },
  brute: { hp: 26, speed: 1.1, drift: 0.8, kills: 5, radius: 0.75 },
  bloater: { hp: 6, speed: 1.2, drift: 0.8, kills: 3, radius: 0.6 },
  spitter: { hp: 4, speed: 1, drift: 0.5, kills: 1, radius: 0.4 },
  gunner: { hp: 5, speed: 1, drift: 0.5, kills: 1, radius: 0.4 },
}

export const BLOAT = { radius: 2.2, damage: 9 }
export const SPIT = { reach: 17, every: 2.4, speed: 9, radius: 0.55 }

// `aim` is the time its line of fire shows before the burst, `gap` the time between two rounds.
export const GUN = { reach: 20, every: 2.4, aim: 1, rounds: 4, gap: 0.09, speed: 24, radius: 0.45 }

export const SPIKES = { half: 1.2, depth: 0.8 }
export const MINE = { trigger: 0.5, radius: 1.7, damage: 9, kills: 8 }

// `crate` and `spikes` are the hit points lost by running over one.
export const TRUCK = { hp: 60, half: 1.35, depth: 2.1, crate: 12, spikes: 10 }
export const ROADBLOCK = { depth: 0.6 }

export const BOSSES: Record<BossId, { drift: number; radius: number }> = {
  towman: { drift: 0.9, radius: 1.5 },
  boilerman: { drift: 0.7, radius: 1.5 },
  anchor: { drift: 0.8, radius: 1.5 },
  mole: { drift: 1.2, radius: 1.4 },
  snowplough: { drift: 0.6, radius: 1.8 },
  driller: { drift: 0.8, radius: 1.5 },
  crane: { drift: 0.6, radius: 1.6 },
  logger: { drift: 0.9, radius: 1.5 },
  sergeant: { drift: 1, radius: 1.4 },
  wrecker: { drift: 0.7, radius: 1.7 },
}
// Seconds between the drawing on the ground and the blow.
export const WARNING = 1.25
// Survivors that a blow can always kill, however small the squad.
export const LEAST_KILLS = 2

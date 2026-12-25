export type WeaponId = 'pistol' | 'smg' | 'shotgun' | 'minigun' | 'flamethrower' | 'rocket'
export type ZombieId = 'walker' | 'runner' | 'brute' | 'bloater' | 'spitter' | 'gunner'
export type BossId = 'towman' | 'boilerman' | 'anchor' | 'mole' | 'snowplough'
export type TrapId = 'spikes' | 'mine'
export type GateOp = 'add' | 'sub' | 'mul' | 'div'
export type HintId = 'steer' | 'charge' | 'crate' | 'divider' | 'multiply' | 'boss' | 'trap' | 'gunner'

export interface GateSpec {
  lane: number
  op: GateOp
  value: number
}

// Damage that raises a gate by one, and the most it can gain.
export interface Charge {
  damage: number
  limit: number
}

export interface GatesItem {
  type: 'gates'
  at: number
  gates: GateSpec[]
  charge: Charge
}

export interface CrateItem {
  type: 'crate'
  at: number
  lane: number
  weapon: WeaponId
  hp: number
}

// Without a lane, the horde spreads over the whole route.
export interface HordeItem {
  type: 'horde'
  at: number
  lane?: number
  kind: ZombieId
  count: number
  // Multiplies the hit points of the kind.
  tough: number
}

// Stands between `lane` and the next one.
export interface DividerItem {
  type: 'divider'
  at: number
  to: number
  lane: number
}

// Lies on the road, its middle `x` metres from the middle of the route.
export interface TrapItem {
  type: 'trap'
  at: number
  x: number
  kind: TrapId
}

export type LevelItem = GatesItem | CrateItem | HordeItem | DividerItem | TrapItem

export interface BossSpec {
  kind: BossId
  hp: number
  // Seconds between two attacks.
  pace: number
  // Share of the squad that a blow kills at most.
  share: number
  reinforced: boolean
}

export interface Level {
  id: number
  length: number
  lanes: 2 | 3
  start: number
  items: LevelItem[]
  boss?: BossSpec
  hint?: HintId
  // Survivors to bring home for two and three stars.
  stars: [number, number]
  locked?: boolean
}

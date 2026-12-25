import type { BossSpec, Charge, GateOp, Level, Load, TrapId, WeaponId, ZombieId } from '../content/types.ts'
import type { Bonus } from '../content/upgrades.ts'
import type { Random } from './random.ts'

export interface Survivor {
  id: number
  x: number
  // Relative to the centre of the squad.
  dz: number
}

export interface Bullet {
  id: number
  x: number
  z: number
  slope: number
  left: number
  damage: number
  weapon: WeaponId
  hit: number[] | null
}

// A burst being prepared, then fired, along a line that no longer moves.
export interface Burst {
  slope: number
  // Seconds before the next round.
  left: number
  rounds: number
}

export interface Zombie {
  id: number
  kind: ZombieId
  x: number
  z: number
  hp: number
  tough: number
  // Where it aims, relative to the centre of the squad.
  aim: number
  timer: number
  awake: boolean
  burst: Burst | null
}

export interface Gate {
  id: number
  at: number
  lane: number
  op: GateOp
  // Signed for `add` and `sub`: a charged `sub` can become positive.
  value: number
  base: number
  charge: Charge
  received: number
}

export interface GateRow {
  at: number
  gates: Gate[]
}

export interface Crate {
  id: number
  x: number
  z: number
  hp: number
  full: number
  holds: Load
}

export interface Pickup {
  id: number
  x: number
  z: number
  holds: Load
}

export interface Vehicle {
  hp: number
}

export interface Roadblock {
  id: number
  z: number
  hp: number
  full: number
}

export interface Trap {
  id: number
  kind: TrapId
  x: number
  z: number
}

export interface Spit {
  id: number
  kind: 'spit' | 'round'
  x: number
  z: number
  slope: number
}

// A strip when `radius` is 0, a disc otherwise.
export interface Blow {
  id: number
  x: number
  z: number
  half: number
  radius: number
  // Seconds before it lands.
  left: number
}

export interface Boss {
  spec: BossSpec
  x: number
  z: number
  hp: number
  timer: number
  attacks: number
}

export type SimEvent =
  | { type: 'shot'; weapon: WeaponId }
  | { type: 'hit'; x: number; z: number }
  | { type: 'blast'; x: number; z: number; radius: number }
  | { type: 'zombieKilled'; x: number; z: number; kind: ZombieId }
  | { type: 'survivorKilled'; x: number; z: number }
  | { type: 'gatePassed'; op: GateOp; value: number; gained: number; lane: number; at: number }
  | { type: 'gateCharged'; id: number }
  | { type: 'crateBroken'; x: number; z: number; opened: boolean }
  | { type: 'weaponTaken'; weapon: WeaponId }
  | { type: 'vehicleTaken' }
  | { type: 'vehicleHit' }
  | { type: 'vehicleBroken' }
  | { type: 'roadblockBroken'; z: number }
  | { type: 'crashed' }
  | { type: 'spat'; x: number; z: number }
  | { type: 'aimed' }
  | { type: 'roundFired'; x: number; z: number }
  | { type: 'bossWarned' }
  | { type: 'bossStruck'; blow: Blow }
  | { type: 'bossKilled'; x: number; z: number }
  | { type: 'won' }
  | { type: 'lost' }

export interface World {
  level: Level
  bonus: Bonus
  // Multiplies what zombies kill.
  force: number
  random: Random
  nextId: number
  time: number
  status: 'running' | 'won' | 'lost'
  x: number
  z: number
  // Half width and half depth of the formation.
  half: number
  depth: number
  survivors: Survivor[]
  overflow: number
  weapon: WeaponId
  cooldown: number
  volley: number
  bullets: Bullet[]
  zombies: Zombie[]
  rows: GateRow[]
  crates: Crate[]
  pickups: Pickup[]
  spits: Spit[]
  traps: Trap[]
  roadblocks: Roadblock[]
  vehicle: Vehicle | null
  // Ran into a roadblock: the level is lost whatever the number of survivors.
  crashed: boolean
  blows: Blow[]
  boss: Boss | null
  events: SimEvent[]
}

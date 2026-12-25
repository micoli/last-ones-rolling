import type { DifficultyId } from '../content/difficulty.ts'
import type { Level } from '../content/types.ts'
import { type Bonus, NO_BONUS } from '../content/upgrades.ts'
import { createWorld } from '../sim/create.ts'
import { laneCentre } from '../sim/route.ts'
import { step } from '../sim/step.ts'
import { createPlayer, type Player } from './player.ts'
import type { Profile } from './profile.ts'

export interface Result {
  won: boolean
  survivors: number
  share: number
  seconds: number
}

const MAX_SECONDS = 240

const run = (level: Level, player: Player, bonus: Bonus, difficulty?: DifficultyId): Result => {
  const world = createWorld(level, bonus, level.id, 0, difficulty)
  while (world.status === 'running' && world.time < MAX_SECONDS) step(world, player.steer(world))
  return {
    won: world.status === 'won',
    survivors: world.survivors.length,
    share: Math.min(1, world.z / level.length),
    seconds: world.time,
  }
}

export const play = (level: Level, profile: Profile, seed = 1, bonus: Bonus = NO_BONUS, difficulty?: DifficultyId) =>
  run(level, createPlayer(profile, seed), bonus, difficulty)

// Someone who never touches the wheel, from each lane and from the middle of the road.
export const idleWins = (level: Level) => {
  const places = [0, ...Array.from({ length: level.lanes }, (_, lane) => laneCentre(level, lane))]
  return places.filter((x) => run(level, { steer: () => x }, NO_BONUS).won).length
}

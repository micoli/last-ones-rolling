import { RUN_SPEED, STEER_SPEED, STEP } from '../content/rules.ts'
import { fightBoss } from './boss.ts'
import { fire, flyBullets } from './fire.ts'
import { arrange, clampSteering, squadCorridor } from './formation.ts'
import { flySpits, moveHorde } from './horde.ts'
import { passGates, takePickups, touchCrates, touchRoadblock } from './pass.ts'
import { springTraps } from './traps.ts'
import { parkVehicle } from './vehicle.ts'
import type { World } from './world.ts'

const advance = (world: World, targetX: number) => {
  const corridor = squadCorridor(world)
  const target = clampSteering(world, corridor, targetX)
  const gap = target - world.x
  world.x += Math.min(Math.abs(gap), STEER_SPEED * STEP) * Math.sign(gap)
  world.z += RUN_SPEED * STEP
  if (world.boss) world.z = Math.min(world.z, world.level.length)
  arrange(world, corridor)
}

const settle = (world: World) => {
  if (world.survivors.length === 0 || world.crashed) world.status = 'lost'
  else if (!world.boss && world.z >= world.level.length) world.status = 'won'
  if (world.status !== 'running') world.events.push({ type: world.status })
}

// Moves the world by one sixtieth of a second. `events` then holds what happened during that step only.
export const step = (world: World, targetX: number) => {
  world.events.length = 0
  if (world.status !== 'running') return
  world.time += STEP
  advance(world, targetX)
  passGates(world)
  if (world.survivors.length > 0) fire(world)
  flyBullets(world)
  moveHorde(world)
  flySpits(world)
  touchCrates(world)
  touchRoadblock(world)
  springTraps(world)
  takePickups(world)
  parkVehicle(world)
  fightBoss(world)
  settle(world)
}

import { TRUCK } from '../content/rules.ts'
import type { World } from './world.ts'

const PARKING = 8

export const onVehicle = (world: World, x: number, z: number, reach: number) =>
  Math.abs(x - world.x) < TRUCK.half + reach && Math.abs(z - world.z) < TRUCK.depth + reach

export const batter = (world: World, damage: number) => {
  if (!world.vehicle) return
  world.vehicle.hp -= damage
  world.events.push({ type: 'vehicleHit' })
  if (world.vehicle.hp > 0) return
  world.vehicle = null
  world.events.push({ type: 'vehicleBroken' })
}

// Bosses are fought on foot.
export const parkVehicle = (world: World) => {
  if (world.vehicle && world.boss && world.z > world.level.length - PARKING) world.vehicle = null
}

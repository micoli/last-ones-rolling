import { MAX_SURVIVORS, RUN_SPEED, TRUCK, WEAPONS, ZOMBIES } from '../content/rules.ts'
import type { Load, WeaponId } from '../content/types.ts'
import { chargeable } from '../sim/fire.ts'
import { outcome } from '../sim/pass.ts'
import { dividers, laneAt } from '../sim/route.ts'
import type { World } from '../sim/world.ts'

const SIGHT = 30

// Worth of a new truck, for each hit point it adds.
const ARMOUR = 0.7

const worth = (weapon: WeaponId) => {
  const { damage, rate, pellets, range, pierce, blast } = WEAPONS[weapon]
  return damage * rate * pellets * (pierce ? 2.2 : 1) * (blast ? 2.6 : 1) * Math.min(1, range / 18)
}

// Damage the squad deals on a lane before it reaches `distance`.
const firepower = (world: World, count: number, distance: number) => {
  const { damage, rate, pellets, range } = WEAPONS[world.weapon]
  const seconds = Math.max(0, Math.min(distance, range) - 1) / RUN_SPEED
  return damage * rate * pellets * world.bonus.damage * world.bonus.rate * count * seconds
}

const walled = (world: World, at: number) => dividers(world.level).some((divider) => divider.at < at && divider.to > at)

const gain = (world: World, load: Load, count: number) =>
  load === 'truck' ? (TRUCK.hp - (world.vehicle?.hp ?? 0)) * ARMOUR : (worth(load) / worth(world.weapon) - 1) * count * 0.45

// What the squad would be worth after the next metres, if it held this lane.
export const forecast = (world: World, lane: number) => {
  let count = world.survivors.length
  let score = 0
  let shield = world.vehicle?.hp ?? 0
  const lose = (kills: number) => {
    const absorbed = Math.min(shield, kills)
    shield -= absorbed
    count -= kills - absorbed
  }
  let spare = firepower(world, count, 20)
  const things = [
    ...world.rows.map((row) => ({ at: row.at, row, crate: null, zombie: null })),
    ...world.crates.map((crate) => ({ at: crate.z, row: null, crate, zombie: null })),
    ...world.zombies.map((zombie) => ({ at: zombie.z, row: null, crate: null, zombie })),
  ]
    .filter(({ at }) => at > world.z - 1 && at < world.z + SIGHT)
    .sort((a, b) => a.at - b.at)
  for (const { at, row, crate, zombie } of things) {
    const distance = at - world.z
    if (row) {
      const gate = row.gates.find((candidate) => candidate.lane === lane)
      if (!gate) continue
      const { damage, limit } = gate.charge
      const room = chargeable(gate) ? limit - (gate.value - gate.base) : 0
      const charged = Math.min(room, Math.floor((0.5 * firepower(world, count, distance)) / damage))
      count = Math.min(MAX_SURVIVORS, outcome(count, { op: gate.op, value: gate.value + charged }))
    }
    if (crate && laneAt(world.level, crate.x) === lane) {
      const breakable = crate.hp < firepower(world, count, distance) * 0.8
      if (breakable) {
        score += gain(world, crate.holds, count)
        spare -= crate.hp
      } else lose(shield > 0 ? TRUCK.crate : Math.min(count, 6 + count * 0.3))
    }
    if (zombie) {
      const { kills, speed } = ZOMBIES[zombie.kind]
      const same = laneAt(world.level, zombie.x) === lane
      if (same) {
        spare -= zombie.hp
        if (spare < 0) lose(kills * 0.8)
      } else if (!walled(world, at)) lose(kills * (speed > 3 ? 0.35 : 0.2))
    }
    if (count <= 0) return score - 50 + distance
  }
  return score + count
}

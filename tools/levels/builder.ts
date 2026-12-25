import { MAX_SURVIVORS, WEAPONS, ZOMBIES } from '../../src/content/rules.ts'
import type { BossSpec, GateOp, GateSpec, HintId, Level, LevelItem, Load, TrapId, WeaponId, ZombieId } from '../../src/content/types.ts'

export interface Plan {
  id: number
  lanes: 2 | 3
  start: number
  // Multiplies the hit points of all that resists.
  threat: number
  hint?: HintId
}

const EFFICIENCY: Record<WeaponId, number> = { pistol: 1, smg: 1, shotgun: 0.75, minigun: 1, flamethrower: 1.3, rocket: 1.7 }

export const strengthOf = (weapon: WeaponId) => {
  const { damage, rate, pellets } = WEAPONS[weapon]
  return damage * rate * pellets * EFFICIENCY[weapon]
}

const tidy = (value: number) => Math.round(value * 10) / 10

// Lays a level out from start to finish while guessing how strong a careful squad is at each point.
export class Builder {
  at = 24
  count: number
  weapon: WeaponId = 'pistol'
  readonly items: LevelItem[] = []
  readonly plan: Plan

  constructor(plan: Plan) {
    this.plan = plan
    this.count = plan.start
  }

  get power() {
    return this.count * strengthOf(this.weapon)
  }

  walk(metres: number) {
    this.at += metres
    return this
  }

  // The first gate is the one a careful player takes.
  gates(best: GateSpec, ...others: GateSpec[]) {
    const limit = Math.max(2, Math.round(this.count * 0.25))
    const charge = { damage: tidy(Math.max(1, (this.power * 1.6) / limit)), limit }
    this.items.push({ type: 'gates', at: tidy(this.at), charge, gates: [best, ...others].sort((a, b) => a.lane - b.lane) })
    this.count = Math.min(MAX_SURVIVORS, Math.max(1, applied(this.count, best.op, best.value + (best.op === 'add' ? limit * 0.4 : 0))))
    return this
  }

  // `seconds` is the time the whole squad needs to shoot it down.
  horde(kind: ZombieId, count: number, seconds: number, lane?: number) {
    const total = Math.max(1, Math.min(160, Math.round(count)))
    const tough = tidy(Math.max(0.5, (this.plan.threat * this.power * seconds) / (total * ZOMBIES[kind].hp)))
    this.items.push({ type: 'horde', at: tidy(this.at), ...(lane === undefined ? {} : { lane }), kind, count: total, tough })
    return this
  }

  crate(holds: Load, lane: number, seconds = 1.5) {
    const hp = Math.max(4, Math.round(Math.min(1.5, 0.6 + this.plan.threat * 0.4) * this.power * seconds))
    this.items.push({ type: 'crate', at: tidy(this.at), lane, ...(holds === 'truck' ? { vehicle: holds } : { weapon: holds }), hp })
    return this
  }

  take(weapon: WeaponId) {
    this.weapon = weapon
    return this
  }

  divider(lane: number, metres: number, back = 0) {
    this.items.push({ type: 'divider', at: tidy(this.at - back), to: tidy(this.at - back + metres), lane })
    return this
  }

  trap(kind: TrapId, x: number, back = 0) {
    this.items.push({ type: 'trap', at: tidy(this.at - back), x: tidy(x), kind })
    return this
  }

  // The calibration replaces its hit points, once it knows who gets there.
  roadblock() {
    this.items.push({ type: 'roadblock', at: tidy(this.at), hp: 1 })
    return this
  }

  finish(boss?: Omit<BossSpec, 'hp' | 'share'> & { seconds: number }): Level {
    const { id, lanes, start, threat, hint } = this.plan
    const level: Level = {
      id,
      length: Math.round(this.at + 14),
      lanes,
      start,
      items: this.items.sort((a, b) => a.at - b.at),
      stars: [1, 1],
    }
    if (hint) level.hint = hint
    if (boss) {
      const { seconds, ...spec } = boss
      // The calibration replaces the share, and these seconds of fire by hit points, once it knows who gets there.
      level.boss = { ...spec, share: 0.2, hp: Math.round(seconds * (0.7 + 0.3 * Math.min(2.5, threat))) }
    }
    return level
  }
}

export const applied = (count: number, op: GateOp, value: number) => {
  if (op === 'add') return count + value
  if (op === 'sub') return count - value
  return op === 'mul' ? count * value : Math.ceil(count / value)
}

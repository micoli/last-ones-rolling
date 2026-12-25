import { ROUTE_WIDTH } from '../content/rules.ts'
import type { DividerItem, Level } from '../content/types.ts'

export const laneWidth = (level: Pick<Level, 'lanes'>) => ROUTE_WIDTH / level.lanes
export const laneStart = (level: Pick<Level, 'lanes'>, lane: number) => -ROUTE_WIDTH / 2 + lane * laneWidth(level)
export const laneCentre = (level: Pick<Level, 'lanes'>, lane: number) => laneStart(level, lane) + laneWidth(level) / 2

export const laneAt = (level: Pick<Level, 'lanes'>, x: number) =>
  Math.min(level.lanes - 1, Math.max(0, Math.floor((x + ROUTE_WIDTH / 2) / laneWidth(level))))

const dividersOf = new WeakMap<Level, DividerItem[]>()

export const dividers = (level: Level): DividerItem[] => {
  const known = dividersOf.get(level)
  if (known) return known
  const found = level.items.filter((item) => item.type === 'divider')
  dividersOf.set(level, found)
  return found
}

export interface Corridor {
  low: number
  high: number
}

// The free width around `x`, over the stretch from `from` to `to`.
export const corridorAt = (level: Level, x: number, from: number, to: number): Corridor => {
  const corridor = { low: -ROUTE_WIDTH / 2, high: ROUTE_WIDTH / 2 }
  for (const divider of dividers(level)) {
    if (divider.at > to || divider.to < from) continue
    const wall = laneStart(level, divider.lane + 1)
    if (x < wall) corridor.high = Math.min(corridor.high, wall)
    else corridor.low = Math.max(corridor.low, wall)
  }
  return corridor
}

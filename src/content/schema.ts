import { z } from 'zod'
import { LEVEL_COUNT } from './rules.ts'
import type { Level } from './types.ts'

const at = z.number().positive()
const lane = z.number().int().min(0).max(2)

const gates = z.strictObject({
  type: z.literal('gates'),
  at,
  charge: z.strictObject({ damage: z.number().positive(), limit: z.number().int().min(0) }),
  gates: z
    .array(z.strictObject({ lane, op: z.enum(['add', 'sub', 'mul', 'div']), value: z.number().int().positive() }))
    .min(1)
    .max(3),
})

const crate = z.strictObject({
  type: z.literal('crate'),
  at,
  lane,
  weapon: z.enum(['pistol', 'smg', 'shotgun', 'minigun', 'flamethrower', 'rocket']).optional(),
  vehicle: z.enum(['truck']).optional(),
  hp: z.number().int().positive(),
})

const roadblock = z.strictObject({ type: z.literal('roadblock'), at, hp: z.number().int().positive() })

const horde = z.strictObject({
  type: z.literal('horde'),
  at,
  lane: lane.optional(),
  kind: z.enum(['walker', 'runner', 'brute', 'bloater', 'spitter', 'gunner']),
  count: z.number().int().min(1).max(160),
  tough: z.number().positive(),
})

const divider = z.strictObject({ type: z.literal('divider'), at, to: at, lane: z.number().int().min(0).max(1) })

const trap = z.strictObject({ type: z.literal('trap'), at, x: z.number().min(-4).max(4), kind: z.enum(['spikes', 'mine']) })

const boss = z.strictObject({
  kind: z.enum(['towman', 'boilerman', 'anchor', 'mole', 'snowplough', 'driller', 'crane', 'logger', 'sergeant', 'wrecker']),
  hp: z.number().int().positive(),
  pace: z.number().min(1.4),
  share: z.number().min(0.05).max(0.7),
  reinforced: z.boolean(),
})

export const levelSchema: z.ZodType<Level> = z
  .strictObject({
    id: z.number().int().min(1).max(LEVEL_COUNT),
    length: at,
    lanes: z.union([z.literal(2), z.literal(3)]),
    start: z.number().int().min(1),
    items: z.array(z.discriminatedUnion('type', [gates, crate, horde, divider, trap, roadblock])),
    boss: boss.optional(),
    hint: z.enum(['steer', 'charge', 'crate', 'divider', 'multiply', 'boss', 'trap', 'gunner', 'vehicle', 'roadblock']).optional(),
    stars: z.tuple([z.number().int().min(1), z.number().int().min(1)]),
    locked: z.boolean().optional(),
  })
  .refine((level) => level.items.every((item) => item.at < level.length), 'an item stands beyond the finish line')
  .refine(
    (level) => level.items.every((item) => item.type !== 'crate' || (item.weapon === undefined) !== (item.vehicle === undefined)),
    'a crate holds a weapon or a vehicle',
  )
  .refine(
    (level) =>
      level.items.every((item) => {
        if (item.type === 'gates')
          return (
            new Set(item.gates.map((gate) => gate.lane)).size === item.gates.length && item.gates.every((gate) => gate.lane < level.lanes)
          )
        if (item.type === 'divider') return item.lane < level.lanes - 1 && item.to > item.at
        if (item.type === 'trap' || item.type === 'roadblock') return true
        return (item.lane ?? 0) < level.lanes
      }),
    'an item stands outside the lanes',
  )

import { describe, expect, it } from 'vitest'
import { play } from '../bots/play.ts'
import { STEADY } from '../bots/profile.ts'
import { DIFFICULTIES, type DifficultyId, harden } from '../content/difficulty.ts'
import { BOSSES, MAX_SURVIVORS, MINE, TRUCK } from '../content/rules.ts'
import type { BossId, Level } from '../content/types.ts'
import { createWorld } from './create.ts'
import { outcome } from './pass.ts'
import { laneCentre } from './route.ts'
import { step } from './step.ts'
import type { SimEvent, World } from './world.ts'

const level = (changes: Partial<Level> = {}): Level => ({
  id: 1,
  length: 60,
  lanes: 2,
  start: 10,
  items: [],
  stars: [5, 10],
  ...changes,
})

const run = (world: World, targetX = 0, seconds = 60) => {
  const seen: SimEvent[] = []
  while (world.status === 'running' && world.time < seconds) {
    step(world, targetX)
    seen.push(...world.events)
  }
  return seen
}

const LEFT = laneCentre({ lanes: 2 }, 0)
const RIGHT = laneCentre({ lanes: 2 }, 1)

describe('gates', () => {
  it('rounds a division up, so that it never kills everyone', () => {
    expect(outcome(1, { op: 'div', value: 3 })).toBe(1)
    expect(outcome(7, { op: 'div', value: 2 })).toBe(4)
  })

  it('loses the level when a subtraction takes everyone', () => {
    const world = createWorld(
      level({
        start: 1,
        items: [{ type: 'gates', charge: { damage: 1000, limit: 1 }, at: 10, gates: [{ lane: 0, op: 'sub', value: 3 }] }],
      }),
    )
    run(world, LEFT)
    expect(world.status).toBe('lost')
  })

  it('applies the gate of the lane that holds the centre, to the whole squad', () => {
    const items: Level['items'] = [
      {
        type: 'gates',
        charge: { damage: 5, limit: 8 },
        at: 20,
        gates: [
          { lane: 0, op: 'mul', value: 3 },
          { lane: 1, op: 'div', value: 2 },
        ],
      },
    ]
    const left = createWorld(level({ items }))
    run(left, -0.3)
    expect(left.survivors).toHaveLength(30)
    const right = createWorld(level({ items }))
    run(right, 0.3)
    expect(right.survivors).toHaveLength(5)
  })

  it('charges a subtraction until it helps, but not beyond its limit', () => {
    const world = createWorld(
      level({ start: 20, items: [{ type: 'gates', charge: { damage: 1, limit: 8 }, at: 30, gates: [{ lane: 0, op: 'sub', value: 5 }] }] }),
    )
    run(world, LEFT)
    expect(world.survivors).toHaveLength(23)
  })

  it('turns the survivors beyond the limit into overflow', () => {
    const world = createWorld(
      level({ start: 90, items: [{ type: 'gates', charge: { damage: 5, limit: 8 }, at: 10, gates: [{ lane: 0, op: 'mul', value: 3 }] }] }),
    )
    run(world, LEFT)
    expect(world.survivors).toHaveLength(MAX_SURVIVORS)
    expect(world.overflow).toBe(70)
  })
})

describe('crates', () => {
  it('gives its weapon once destroyed', () => {
    const world = createWorld(level({ items: [{ type: 'crate', at: 30, lane: 0, weapon: 'minigun', hp: 20 }] }))
    run(world, LEFT)
    expect(world.weapon).toBe('minigun')
    expect(world.survivors).toHaveLength(10)
  })

  it('kills those who touch it intact, and keeps its weapon', () => {
    const world = createWorld(level({ start: 40, items: [{ type: 'crate', at: 30, lane: 0, weapon: 'minigun', hp: 1e6 }] }))
    run(world, LEFT)
    expect(world.weapon).toBe('pistol')
    expect(world.survivors.length).toBeLessThan(40)
  })
})

describe('zombies', () => {
  it('trades one survivor for one walker', () => {
    const world = createWorld(level({ start: 10, items: [{ type: 'horde', at: 20, kind: 'walker', count: 4, tough: 1, lane: 0 }] }))
    world.weapon = 'flamethrower'
    world.bonus = { survivors: 0, damage: 0, rate: 1 }
    run(world, LEFT)
    expect(world.survivors).toHaveLength(6)
  })

  it('spreads the explosion of a bloater to its neighbours', () => {
    const world = createWorld(
      level({
        items: [
          { type: 'horde', at: 24, kind: 'bloater', count: 1, tough: 1, lane: 0 },
          { type: 'horde', at: 24.5, kind: 'walker', count: 3, tough: 1, lane: 0 },
        ],
      }),
    )
    const kills = run(world, LEFT).filter((event) => event.type === 'zombieKilled')
    expect(kills).toHaveLength(4)
    expect(world.survivors).toHaveLength(10)
  })
})

describe('gunners', () => {
  const plan = level({ start: 30, length: 80, items: [{ type: 'horde', at: 30, kind: 'gunner', count: 1, tough: 1000, lane: 0 }] })

  it('shows its line of fire, then hits those who stay on it', () => {
    const world = createWorld(plan)
    const seen: SimEvent[] = []
    while (!seen.some((event) => event.type === 'aimed')) {
      step(world, 0)
      seen.push(...world.events)
    }
    const aimedAt = world.time
    expect(world.survivors).toHaveLength(30)
    while (!seen.some((event) => event.type === 'survivorKilled')) {
      step(world, 0)
      seen.push(...world.events)
    }
    expect(world.time - aimedAt).toBeGreaterThan(1)
  })

  it('misses those who leave it', () => {
    const world = createWorld({ ...plan, start: 6 })
    let target = 0
    let killed = 0
    while (world.z < 22) {
      step(world, target)
      if (world.events.some((event) => event.type === 'aimed')) target = 3.4
      killed += world.events.filter((event) => event.type === 'survivorKilled').length
    }
    expect(killed).toBe(0)
  })
})

describe('traps', () => {
  it('kills only those who step on the spikes', () => {
    const items: Level['items'] = [{ type: 'trap', at: 30, x: 3, kind: 'spikes' }]
    const through = createWorld(level({ start: 100, items }))
    run(through, 1.5)
    expect(through.survivors.length).toBeGreaterThan(20)
    expect(through.survivors.length).toBeLessThan(90)
    const aside = createWorld(level({ start: 20, items }))
    run(aside, -2)
    expect(aside.survivors).toHaveLength(20)
  })

  it('sets a mine off once, zombies included', () => {
    const items: Level['items'] = [
      { type: 'trap', at: 30, x: 0, kind: 'mine' },
      { type: 'horde', at: 36, kind: 'brute', count: 1, tough: 1 },
    ]
    const world = createWorld(level({ start: 40, items }), { survivors: 0, damage: 0, rate: 1 })
    const brute = world.zombies[0]!
    const seen = run(world, 0, 5.2)
    expect(seen.filter((event) => event.type === 'blast')).toHaveLength(1)
    expect(world.traps).toHaveLength(0)
    expect(world.survivors.length).toBeLessThan(40)
    expect(brute.hp).toBeLessThan(26)
  })

  it('is seen by a careful player', () => {
    const items: Level['items'] = [
      { type: 'trap', at: 30, x: 0, kind: 'spikes' },
      { type: 'trap', at: 30, x: 3, kind: 'spikes' },
    ]
    expect(play(level({ start: 30, items }), STEADY).survivors).toBe(30)
  })
})

describe('roadblocks', () => {
  it('ends the level when the squad runs into it, whatever its size', () => {
    const world = createWorld(level({ start: 150, items: [{ type: 'roadblock', at: 30, hp: 1e6 }] }))
    const seen = run(world)
    expect(world.status).toBe('lost')
    expect(world.survivors.length).toBe(150)
    expect(seen.some((event) => event.type === 'crashed')).toBe(true)
  })

  it('lets the squad through once destroyed', () => {
    const world = createWorld(level({ start: 20, items: [{ type: 'roadblock', at: 30, hp: 40 }] }))
    run(world)
    expect(world.status).toBe('won')
    expect(world.survivors).toHaveLength(20)
  })

  it('holds back the zombies that stand behind it', () => {
    const items: Level['items'] = [
      { type: 'roadblock', at: 40, hp: 1e6 },
      { type: 'horde', at: 50, kind: 'runner', count: 5, tough: 1 },
    ]
    const world = createWorld(level({ items }))
    const seen = run(world)
    expect(seen.some((event) => event.type === 'survivorKilled')).toBe(false)
  })
})

describe('vehicles', () => {
  const aboard = (changes: Partial<Level>) => {
    const world = createWorld(level(changes), { survivors: 0, damage: 0, rate: 1 })
    world.vehicle = { hp: TRUCK.hp }
    return world
  }

  it('comes out of a crate', () => {
    const world = createWorld(level({ start: 20, items: [{ type: 'crate', at: 30, lane: 0, vehicle: 'truck', hp: 20 }] }))
    run(world, LEFT)
    expect(world.vehicle).toEqual({ hp: TRUCK.hp })
    expect(world.weapon).toBe('pistol')
  })

  it('takes the blows in place of the survivors', () => {
    const world = aboard({
      start: 30,
      items: [
        { type: 'horde', at: 20, kind: 'walker', count: 6, tough: 1 },
        { type: 'trap', at: 40, x: 0, kind: 'spikes' },
        { type: 'trap', at: 48, x: 0, kind: 'mine' },
      ],
    })
    run(world)
    expect(world.survivors).toHaveLength(30)
    expect(world.vehicle!.hp).toBeLessThanOrEqual(TRUCK.hp - TRUCK.spikes - MINE.kills)
  })

  it('breaks without hurting anyone, and the squad goes on', () => {
    const world = aboard({ start: 30, items: [{ type: 'trap', at: 20, x: 0, kind: 'spikes' }] })
    world.vehicle!.hp = 1
    const seen = run(world)
    expect(seen.filter((event) => event.type === 'vehicleBroken')).toHaveLength(1)
    expect(world.vehicle).toBeNull()
    expect(world.survivors).toHaveLength(30)
  })

  it('still applies gates to the survivors', () => {
    const world = aboard({
      start: 30,
      items: [{ type: 'gates', charge: { damage: 1e6, limit: 1 }, at: 20, gates: [{ lane: 0, op: 'sub', value: 10 }] }],
    })
    run(world, LEFT)
    expect(world.survivors).toHaveLength(20)
  })

  it('does not go through a roadblock', () => {
    const world = aboard({ items: [{ type: 'roadblock', at: 30, hp: 100 }] })
    run(world)
    expect(world.status).toBe('lost')
  })

  it('stays behind when a boss waits', () => {
    const world = aboard({ start: 80, boss: { kind: 'towman', hp: 100, pace: 2.5, share: 0.2, reinforced: false } })
    run(world, 0, 11)
    expect(world.z).toBe(60)
    expect(world.vehicle).toBeNull()
  })
})

describe('dividers', () => {
  it('keeps the squad in its lane, even a large one', () => {
    const world = createWorld(level({ start: 150, items: [{ type: 'divider', at: 10, to: 50, lane: 0 }] }))
    while (world.z < 12) step(world, LEFT)
    while (world.z < 40) step(world, RIGHT)
    expect(world.x).toBeLessThan(0)
    expect(Math.max(...world.survivors.map((survivor) => survivor.x))).toBeLessThan(0)
  })
})

describe('bosses', () => {
  const kinds = Object.keys(BOSSES) as BossId[]

  it.each(kinds)('%s stops the squad, strikes, and falls', (kind) => {
    const world = createWorld(level({ start: 80, boss: { kind, hp: 1200, pace: 2.5, share: 0.2, reinforced: false } }))
    const seen = run(world, 0, 120)
    expect(world.z).toBe(60)
    expect(seen.some((event) => event.type === 'bossStruck')).toBe(true)
    expect(seen.some((event) => event.type === 'bossKilled')).toBe(true)
    expect(world.status).toBe('won')
  })
})

describe('difficulties', () => {
  const horde = (count: number, at = 20): Level['items'][number] => ({ type: 'horde', at, kind: 'walker', count, tough: 2 })

  it('leaves the easiest untouched', () => {
    const plan = level({ items: [horde(20)] })
    expect(harden(plan, 'easy')).toBe(plan)
  })

  it('adds zombies, up to what a phone can draw, and turns the others into hit points', () => {
    const { force } = DIFFICULTIES.inferno
    const total = (plan: Level) => plan.items.reduce((sum, item) => sum + (item.type === 'horde' ? item.count * item.tough : 0), 0)
    const count = (plan: Level) => plan.items.reduce((sum, item) => sum + (item.type === 'horde' ? item.count : 0), 0)
    const small = level({ items: [horde(20)] })
    expect(count(harden(small, 'inferno'))).toBe(Math.round(20 * force))
    const crowded = level({ items: [horde(120), horde(120, 25)] })
    expect(count(harden(crowded, 'inferno'))).toBeLessThanOrEqual(301)
    for (const plan of [small, crowded]) expect(total(harden(plan, 'inferno')) / total(plan)).toBeCloseTo(force * force)
  })

  it('makes zombies deadlier', () => {
    const plan = level({ start: 60, items: [horde(30)] })
    const survivorsAt = (difficulty: DifficultyId) => {
      const world = createWorld(plan, { survivors: 0, damage: 0, rate: 1 }, 1, 0, difficulty)
      run(world)
      return world.survivors.length
    }
    expect(survivorsAt('inferno')).toBeLessThan(survivorsAt('easy') - 8)
  })
})

it('plays the same game twice from the same gestures', () => {
  const busy = level({
    items: [
      { type: 'horde', at: 20, kind: 'walker', count: 20, tough: 1 },
      { type: 'horde', at: 35, kind: 'spitter', count: 5, tough: 1 },
    ],
  })
  expect(play(busy, STEADY)).toEqual(play(busy, STEADY))
})

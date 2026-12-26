import { describe, expect, it } from 'vitest'
import { loadLevel } from '../content/levels.ts'
import { createWorld } from '../sim/create.ts'
import { step } from '../sim/step.ts'
import { Past } from './past.ts'

const LEVEL = await loadLevel(1)

describe('past', () => {
  it('shows the squad and the horde between two steps', () => {
    const world = createWorld(LEVEL)
    const past = new Past()
    const before = world.z
    past.remember(world)
    step(world, 1)
    past.look(world, 0)
    expect(past.squadZ).toBeCloseTo(before)
    past.look(world, 0.5)
    expect(past.squadZ).toBeCloseTo((before + world.z) / 2)
    past.look(world, 1)
    expect(past.squadZ).toBe(world.z)
  })

  it('moves by even strides whatever the rate of the screen', () => {
    const world = createWorld(LEVEL)
    const past = new Past()
    const seen: number[] = []
    let owed = 0
    for (let frame = 0; frame < 90; frame++) {
      owed += 60 / 144
      for (; owed >= 1; owed--) {
        past.remember(world)
        step(world, 0)
      }
      past.look(world, owed)
      seen.push(past.squadZ)
    }
    const strides = seen.slice(4).map((z, index) => z - seen[index + 3]!)
    expect(Math.max(...strides) - Math.min(...strides)).toBeLessThan(1e-6)
  })

  it('shows newcomers where they are', () => {
    const world = createWorld(LEVEL)
    const past = new Past()
    past.remember(world)
    past.look(world, 0.3)
    expect(past.x(9999, 2)).toBe(2)
  })
})

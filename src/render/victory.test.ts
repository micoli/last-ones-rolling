import { describe, expect, it } from 'vitest'
import { RUN_SPEED } from '../content/rules.ts'
import { coast, rejoice } from './victory.ts'

const IDS = Array.from({ length: 200 }, (_, id) => id)

describe('victory', () => {
  it('leaves the line at running speed, then stops', () => {
    expect(coast(0)).toBe(0)
    expect(coast(0.001) / 0.001).toBeCloseTo(RUN_SPEED, 1)
    expect(coast(4) - coast(3)).toBeLessThan(0.01)
  })

  it('starts from the running pose', () => {
    for (const id of IDS) {
      const { cheer, facing, hop } = rejoice(id, 0)
      expect([cheer, Math.abs(facing), hop]).toEqual([0, 0, 0])
    }
  })

  it('has every survivor cheering at the camera within a second', () => {
    for (const id of IDS) {
      const { cheer, facing } = rejoice(id, 1)
      expect(cheer).toBe(1)
      expect(Math.cos(facing)).toBeLessThan(-0.9)
    }
  })
})

import { expect, it } from 'vitest'
import { play } from '../bots/play.ts'
import { STEADY } from '../bots/profile.ts'
import { levelAt } from './levels.ts'
import { LEVEL_COUNT } from './rules.ts'
import { levelSchema } from './schema.ts'

const IDS = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1)

it.each(IDS)('level %i follows the format', (id) => {
  const level = levelAt(id)
  expect(levelSchema.parse(level)).toEqual(level)
  expect(level.id).toBe(id)
  expect(level.boss !== undefined).toBe(id % 10 === 0)
})

it.each(IDS)('level %i brings each novelty no sooner than announced', (id) => {
  const { items } = levelAt(id)
  const early = items.filter(
    (item) =>
      (id <= 80 && (item.type === 'trap' || (item.type === 'horde' && item.kind === 'gunner'))) ||
      (id <= 100 && (item.type === 'roadblock' || (item.type === 'crate' && item.vehicle))),
  )
  expect(early).toEqual([])
})

it.each(IDS)('level %i never hides a roadblock', (id) => {
  const { items } = levelAt(id)
  for (const block of items.filter((item) => item.type === 'roadblock')) {
    const near = items.filter(
      (item) =>
        item !== block &&
        item.at > block.at - 24 &&
        // A divider is low: it hides nothing from behind.
        item.at < (item.type === 'divider' ? block.at : block.at + 12),
    )
    expect(near).toEqual([])
  }
})

it.each(IDS)('level %i is won by a careful player without upgrades', (id) => {
  const result = play(levelAt(id), STEADY)
  expect(result.won).toBe(true)
  expect(result.seconds).toBeLessThan(105)
})

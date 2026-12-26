import { expect, it } from 'vitest'
import { play } from '../bots/play.ts'
import { STEADY } from '../bots/profile.ts'
import { loadLevel } from './levels.ts'
import { ALL_LEVELS, SAMPLED_LEVELS } from './samples.ts'
import { levelSchema } from './schema.ts'

it.each(ALL_LEVELS)('level %i follows the format', async (id) => {
  const level = await loadLevel(id)
  expect(levelSchema.parse(level)).toEqual(level)
  expect(level.id).toBe(id)
  expect(level.boss !== undefined).toBe(id % 10 === 0)
})

it.each(ALL_LEVELS)('level %i brings each novelty no sooner than announced', async (id) => {
  const { items } = await loadLevel(id)
  const early = items.filter(
    (item) =>
      (id <= 80 && (item.type === 'trap' || (item.type === 'horde' && item.kind === 'gunner'))) ||
      (id <= 100 && (item.type === 'roadblock' || (item.type === 'crate' && item.vehicle))),
  )
  expect(early).toEqual([])
})

it.each(ALL_LEVELS)('level %i never hides a roadblock', async (id) => {
  const { items } = await loadLevel(id)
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

it.each(SAMPLED_LEVELS)('level %i is won by a careful player without upgrades', async (id) => {
  const result = play(await loadLevel(id), STEADY)
  expect(result.won).toBe(true)
  expect(result.seconds).toBeLessThan(105)
})

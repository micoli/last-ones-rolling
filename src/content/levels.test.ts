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

it.each(IDS)('level %i is won by a careful player without upgrades', (id) => {
  const result = play(levelAt(id), STEADY)
  expect(result.won).toBe(true)
  expect(result.seconds).toBeLessThan(105)
})

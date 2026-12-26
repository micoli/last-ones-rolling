import { expect, it } from 'vitest'
import { settingOf } from './settings.ts'

it('goes through the ten settings again every two hundred levels', () => {
  expect([1, 20, 21, 200, 201, 221, 2307].map(settingOf)).toEqual(['suburb', 'suburb', 'industry', 'ruins', 'suburb', 'industry', 'desert'])
})

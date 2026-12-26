import { expect, it } from 'vitest'
import { DIFFICULTY_IDS } from '../content/difficulty.ts'
import { SETTING_IDS } from '../content/settings.ts'
import { ATMOSPHERES, moodAt } from './atmosphere.ts'
import { MOODS } from './scenery.ts'

it('leaves the settings as they are at the easiest difficulty', () => {
  for (const setting of SETTING_IDS) expect(moodAt(MOODS[setting], 'easy')).toEqual(MOODS[setting])
})

it('gives each difficulty its own sky in every setting, seen from as far', () => {
  for (const setting of SETTING_IDS) {
    const moods = DIFFICULTY_IDS.map((difficulty) => moodAt(MOODS[setting], difficulty))
    expect(new Set(moods.map(({ sky }) => sky)).size).toBe(DIFFICULTY_IDS.length)
    for (const { haze } of moods) expect(haze).toEqual(MOODS[setting].haze)
  }
})

it('keeps zombies greener than red at every difficulty', () => {
  const walker = { red: 0.29, green: 0.69 }
  for (const { zombies } of Object.values(ATMOSPHERES)) expect(walker.green * zombies[1]).toBeGreaterThan(walker.red * zombies[0])
})

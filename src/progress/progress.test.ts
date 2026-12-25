import { beforeEach, expect, it } from 'vitest'
import { levelAt } from '../content/levels.ts'
import { FIRST_OUTFIT } from '../content/outfits.ts'
import { NO_UPGRADES, UPGRADE_STEPS, upgradePrice } from '../content/upgrades.ts'
import { coinsFor, payout, starsFor } from './rewards.ts'
import {
  buyOutfit,
  buyUpgrade,
  eraseProgress,
  isUnlocked,
  parseProgress,
  recordOutcome,
  useProgress,
  wearOutfit,
  wornOutfit,
} from './store.ts'

const win = { won: true, survivors: 500, share: 1, overflow: 0 }

beforeEach(eraseProgress)

it('unlocks a level by winning the one before', () => {
  expect(isUnlocked(useProgress.getState(), 2)).toBe(false)
  recordOutcome(levelAt(1), win)
  expect(isUnlocked(useProgress.getState(), 2)).toBe(true)
  expect(isUnlocked(useProgress.getState(), 3)).toBe(false)
})

it('keeps the best stars', () => {
  recordOutcome(levelAt(1), win)
  recordOutcome(levelAt(1), { ...win, survivors: 1 })
  expect(useProgress.getState().stars).toEqual([3])
})

it('gives stars by survivors, and none for a loss', () => {
  const level = { stars: [10, 20] as [number, number] }
  expect([9, 10, 19, 20].map((survivors) => starsFor(level, { won: true, survivors }))).toEqual([1, 2, 2, 3])
  expect(starsFor(level, { won: false, survivors: 0 })).toBe(0)
})

it('pays a win again a quarter, and a loss by the distance', () => {
  expect(coinsFor(10, win, false, NO_UPGRADES)).toBe(80)
  expect(coinsFor(10, win, true, NO_UPGRADES)).toBe(20)
  expect(coinsFor(10, { won: false, survivors: 0, share: 0.5, overflow: 0 }, false, NO_UPGRADES)).toBe(16)
})

it('sells upgrades only to those who can pay', () => {
  expect(buyUpgrade('damage')).toBe(false)
  useProgress.setState({ coins: 100 })
  expect(buyUpgrade('damage')).toBe(true)
  expect(useProgress.getState()).toMatchObject({ coins: 10, upgrades: { damage: 1 } })
})

it('prices all the upgrades at about what the campaign pays', () => {
  const income = Array.from({ length: 100 }, (_, index) => payout(index + 1)).reduce((sum, coins) => sum + coins, 0)
  const cost = 4 * Array.from({ length: UPGRADE_STEPS }, (_, owned) => upgradePrice(owned)).reduce((sum, price) => sum + price, 0)
  expect(cost / income).toBeGreaterThan(0.85)
  expect(cost / income).toBeLessThan(1.15)
})

it('charges the full price for each outfit, and never sells the same one twice', () => {
  expect(buyOutfit(FIRST_OUTFIT)).toBe(false)
  useProgress.setState({ coins: 45_000 })
  expect(buyOutfit(FIRST_OUTFIT)).toBe(true)
  expect(buyOutfit(FIRST_OUTFIT)).toBe(false)
  expect(buyOutfit({ ...FIRST_OUTFIT, top: 'navy' })).toBe(true)
  expect(buyOutfit({ ...FIRST_OUTFIT, model: 'commando' })).toBe(true)
  expect(useProgress.getState().coins).toBe(5_000)
})

it('wears what was just bought, and changes for nothing', () => {
  useProgress.setState({ coins: 10_000 })
  buyOutfit(FIRST_OUTFIT)
  expect(wornOutfit(useProgress.getState())).toEqual(FIRST_OUTFIT)
  wearOutfit(null)
  expect(wornOutfit(useProgress.getState())).toBeNull()
  wearOutfit(0)
  expect(useProgress.getState()).toMatchObject({ coins: 0, worn: 0 })
})

it('drops unknown and repeated outfits from a save', () => {
  const wardrobe = [{ ...FIRST_OUTFIT, top: 'plaid' }, FIRST_OUTFIT, FIRST_OUTFIT, null]
  expect(parseProgress(JSON.stringify({ stars: [], wardrobe, worn: 3 }))).toMatchObject({ wardrobe: [FIRST_OUTFIT], worn: null })
})

it('starts afresh from an unreadable save, and repairs a damaged one', () => {
  expect(parseProgress('{oops').stars).toEqual([])
  expect(parseProgress(JSON.stringify({ stars: [9, null], coins: -5, upgrades: { damage: 99 } }))).toEqual({
    stars: [3, 1],
    coins: 0,
    upgrades: { ...NO_UPGRADES, damage: UPGRADE_STEPS },
    wardrobe: [],
    worn: null,
  })
})

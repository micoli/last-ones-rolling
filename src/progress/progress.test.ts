import { beforeEach, expect, it } from 'vitest'
import { loadLevel } from '../content/levels.ts'
import { FIRST_OUTFIT, FIXED_OUTFITS } from '../content/outfits.ts'
import { NO_UPGRADES, UPGRADE_STEPS, upgradePrice } from '../content/upgrades.ts'
import { coinsFor, payout, starsFor } from './rewards.ts'
import {
  buyOutfit,
  buyUpgrade,
  chooseDifficulty,
  eraseProgress,
  isUnlocked,
  nextLevel,
  parseProgress,
  recordOutcome,
  useProgress,
  wearOutfit,
  wornOutfit,
} from './store.ts'

const [first, second] = [await loadLevel(1), await loadLevel(2)]
const win = { won: true, survivors: 500, share: 1, overflow: 0 }

beforeEach(eraseProgress)

it('unlocks a level by winning the one before', () => {
  expect(isUnlocked(useProgress.getState(), 2)).toBe(false)
  recordOutcome(first, win)
  expect(isUnlocked(useProgress.getState(), 2)).toBe(true)
  expect(isUnlocked(useProgress.getState(), 3)).toBe(false)
})

it('keeps the best stars', () => {
  recordOutcome(first, win)
  recordOutcome(first, { ...win, survivors: 1 })
  expect(useProgress.getState().stars.easy).toEqual([3])
})

it('keeps a separate progress for each difficulty', () => {
  recordOutcome(first, win)
  recordOutcome(second, win)
  chooseDifficulty('medium')
  expect(nextLevel(useProgress.getState())).toBe(1)
  expect(isUnlocked(useProgress.getState(), 2)).toBe(false)
  recordOutcome(first, { ...win, survivors: 1 })
  expect(useProgress.getState().stars).toEqual({ easy: [3, 3], medium: [1], hard: [], inferno: [] })
  chooseDifficulty('easy')
  expect(nextLevel(useProgress.getState())).toBe(3)
})

it('shares coins, upgrades and outfits between difficulties', () => {
  useProgress.setState({ coins: 10_090 })
  buyUpgrade('damage')
  buyOutfit(FIRST_OUTFIT)
  chooseDifficulty('inferno')
  expect(useProgress.getState()).toMatchObject({ coins: 0, upgrades: { damage: 1 }, wardrobe: [FIRST_OUTFIT], worn: 0 })
})

it('pays a harder win more, but in full only once', () => {
  expect(coinsFor(10, win, false, NO_UPGRADES, 'inferno')).toBe(240)
  const lost = { won: false, survivors: 0, share: 0.5, overflow: 0 }
  expect(coinsFor(10, lost, false, NO_UPGRADES, 'inferno')).toBe(coinsFor(10, lost, false, NO_UPGRADES))
  recordOutcome(first, win)
  chooseDifficulty('medium')
  expect(recordOutcome(first, win).coins).toBe(Math.round(payout(1) * 0.25 * 1.5))
})

it('reads a save made before there were difficulties', () => {
  expect(parseProgress(JSON.stringify({ stars: [3, 2], coins: 7 }))).toMatchObject({
    coins: 7,
    difficulty: 'easy',
    stars: { easy: [3, 2], hard: [] },
  })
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

it('pays no more past the two hundredth level', () => {
  expect(payout(200)).toBe(650)
  expect(payout(2307)).toBe(650)
})

it('sells upgrades only to those who can pay', () => {
  expect(buyUpgrade('damage')).toBe(false)
  useProgress.setState({ coins: 100 })
  expect(buyUpgrade('damage')).toBe(true)
  expect(useProgress.getState()).toMatchObject({ coins: 10, upgrades: { damage: 1 } })
})

it('prices all the upgrades at about what the first hundred levels pay', () => {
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

it('sells the adventurer for 50,000 coins, only as she is', () => {
  const adventurer = FIXED_OUTFITS.adventurer!
  useProgress.setState({ coins: 49_999 })
  expect(buyOutfit(adventurer)).toBe(false)
  useProgress.setState({ coins: 50_000 })
  expect(buyOutfit(adventurer)).toBe(true)
  expect(useProgress.getState().coins).toBe(0)
  const wardrobe = [adventurer, { ...adventurer, top: 'navy' }]
  expect(parseProgress(JSON.stringify({ stars: [], wardrobe })).wardrobe).toEqual([adventurer])
})

it('drops unknown and repeated outfits from a save', () => {
  const wardrobe = [{ ...FIRST_OUTFIT, top: 'plaid' }, FIRST_OUTFIT, FIRST_OUTFIT, null]
  expect(parseProgress(JSON.stringify({ stars: [], wardrobe, worn: 3 }))).toMatchObject({ wardrobe: [FIRST_OUTFIT], worn: null })
})

it('starts afresh from an unreadable save, and repairs a damaged one', () => {
  expect(parseProgress('{oops').stars.easy).toEqual([])
  expect(parseProgress(JSON.stringify({ stars: [9, null], coins: -5, upgrades: { damage: 99 } }))).toEqual({
    stars: { easy: [3, 1], medium: [], hard: [], inferno: [] },
    difficulty: 'easy',
    coins: 0,
    upgrades: { ...NO_UPGRADES, damage: UPGRADE_STEPS },
    wardrobe: [],
    worn: null,
  })
})

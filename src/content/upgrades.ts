export const UPGRADE_IDS = ['survivors', 'damage', 'rate', 'coins'] as const
export type UpgradeId = (typeof UPGRADE_IDS)[number]
export type Upgrades = Record<UpgradeId, number>

export const UPGRADE_STEPS = 10
export const NO_UPGRADES: Upgrades = { survivors: 0, damage: 0, rate: 0, coins: 0 }

// What each step adds: survivors, then per cent.
export const PER_STEP: Upgrades = { survivors: 1, damage: 3, rate: 3, coins: 10 }

const PRICE = 90

export const upgradePrice = (owned: number) => PRICE * (owned + 1)

export interface Bonus {
  survivors: number
  damage: number
  rate: number
}

export const NO_BONUS: Bonus = { survivors: 0, damage: 1, rate: 1 }

export const bonusOf = (upgrades: Upgrades): Bonus => ({
  survivors: upgrades.survivors * PER_STEP.survivors,
  damage: 1 + (upgrades.damage * PER_STEP.damage) / 100,
  rate: 1 + (upgrades.rate * PER_STEP.rate) / 100,
})

export const coinFactor = (upgrades: Upgrades) => 1 + (upgrades.coins * PER_STEP.coins) / 100

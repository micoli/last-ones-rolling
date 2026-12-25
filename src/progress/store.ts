import { create } from 'zustand'
import { isOutfit, MODEL_PRICES, type Outfit, sameOutfit } from '../content/outfits.ts'
import { LEVEL_COUNT } from '../content/rules.ts'
import type { Level } from '../content/types.ts'
import { NO_UPGRADES, UPGRADE_IDS, UPGRADE_STEPS, type UpgradeId, type Upgrades, upgradePrice } from '../content/upgrades.ts'
import { coinsFor, type Outcome, starsFor } from './rewards.ts'

const KEY = 'last-ones-rolling.progress'

export interface Progress {
  // Stars of the levels won, from the first one.
  stars: number[]
  coins: number
  upgrades: Upgrades
  wardrobe: Outfit[]
  // Place in the wardrobe, or null for the work clothes.
  worn: number | null
}

const FRESH: Progress = { stars: [], coins: 0, upgrades: NO_UPGRADES, wardrobe: [], worn: null }

const whole = (value: unknown, most: number) => {
  const number = Math.floor(Number(value))
  return Number.isFinite(number) ? Math.min(most, Math.max(0, number)) : 0
}

const parseWardrobe = (stored: unknown): Outfit[] => {
  if (!Array.isArray(stored)) return []
  const outfits = stored.filter(isOutfit)
  return outfits.filter((outfit, place) => outfits.findIndex((other) => sameOutfit(other, outfit)) === place)
}

export const parseProgress = (text: string | null): Progress => {
  try {
    const stored = JSON.parse(text ?? 'null')
    if (!stored || !Array.isArray(stored.stars)) return FRESH
    const upgrades = { ...NO_UPGRADES }
    for (const id of UPGRADE_IDS) upgrades[id] = whole(stored.upgrades?.[id], UPGRADE_STEPS)
    const wardrobe = parseWardrobe(stored.wardrobe)
    return {
      stars: stored.stars.slice(0, LEVEL_COUNT).map((stars: unknown) => Math.max(1, whole(stars, 3))),
      coins: whole(stored.coins, 1e9),
      upgrades,
      wardrobe,
      worn: Number.isInteger(stored.worn) && wardrobe[stored.worn] ? stored.worn : null,
    }
  } catch {
    return FRESH
  }
}

const load = () => {
  try {
    return parseProgress(localStorage.getItem(KEY))
  } catch {
    return FRESH
  }
}

export const useProgress = create<Progress>(load)

useProgress.subscribe((progress) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Without storage, the progress only lasts for this visit.
  }
})

export const nextLevel = ({ stars }: Pick<Progress, 'stars'>) => Math.min(LEVEL_COUNT, stars.length + 1)
export const isUnlocked = (progress: Pick<Progress, 'stars'>, id: number) => id <= progress.stars.length + 1

export interface Reward {
  stars: number
  coins: number
}

export const recordOutcome = (level: Level, outcome: Outcome): Reward => {
  const progress = useProgress.getState()
  const before = progress.stars[level.id - 1]
  const coins = coinsFor(level.id, outcome, before !== undefined, progress.upgrades)
  const stars = starsFor(level, outcome)
  const next = [...progress.stars]
  // A level opened with a development link may skip the ones before it: it then leaves no trace.
  if (outcome.won && level.id <= next.length + 1) next[level.id - 1] = Math.max(stars, before ?? 0)
  useProgress.setState({ stars: next, coins: progress.coins + coins })
  return { stars, coins }
}

export const buyUpgrade = (id: UpgradeId) => {
  const { coins, upgrades } = useProgress.getState()
  const price = upgradePrice(upgrades[id])
  if (upgrades[id] >= UPGRADE_STEPS || coins < price) return false
  useProgress.setState({ coins: coins - price, upgrades: { ...upgrades, [id]: upgrades[id] + 1 } })
  return true
}

export const wornOutfit = ({ wardrobe, worn }: Pick<Progress, 'wardrobe' | 'worn'>) => (worn === null ? null : (wardrobe[worn] ?? null))

export const wearOutfit = (worn: number | null) => useProgress.setState({ worn })

export const buyOutfit = (outfit: Outfit) => {
  const { coins, wardrobe } = useProgress.getState()
  const price = MODEL_PRICES[outfit.model]
  if (coins < price || wardrobe.some((owned) => sameOutfit(owned, outfit))) return false
  useProgress.setState({ coins: coins - price, wardrobe: [...wardrobe, outfit], worn: wardrobe.length })
  return true
}

export const eraseProgress = () => useProgress.setState(FRESH)

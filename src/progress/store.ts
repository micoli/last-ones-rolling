import { create } from 'zustand'
import { DIFFICULTY_IDS, type DifficultyId } from '../content/difficulty.ts'
import { isOutfit, MODEL_PRICES, type Outfit, sameOutfit } from '../content/outfits.ts'
import { LEVEL_COUNT } from '../content/rules.ts'
import type { Level } from '../content/types.ts'
import { NO_UPGRADES, UPGRADE_IDS, UPGRADE_STEPS, type UpgradeId, type Upgrades, upgradePrice } from '../content/upgrades.ts'
import { coinsFor, type Outcome, starsFor } from './rewards.ts'

const KEY = 'last-ones-rolling.progress'

export interface Progress {
  // Each difficulty has its own progress: the stars of the levels won, from the first one.
  stars: Record<DifficultyId, number[]>
  difficulty: DifficultyId
  coins: number
  upgrades: Upgrades
  wardrobe: Outfit[]
  // Place in the wardrobe, or null for the work clothes.
  worn: number | null
}

const NO_STARS: Progress['stars'] = { easy: [], medium: [], hard: [], inferno: [] }

const FRESH: Progress = { stars: NO_STARS, difficulty: 'easy', coins: 0, upgrades: NO_UPGRADES, wardrobe: [], worn: null }

const whole = (value: unknown, most: number) => {
  const number = Math.floor(Number(value))
  return Number.isFinite(number) ? Math.min(most, Math.max(0, number)) : 0
}

const parseWardrobe = (stored: unknown): Outfit[] => {
  if (!Array.isArray(stored)) return []
  const outfits = stored.filter(isOutfit)
  return outfits.filter((outfit, place) => outfits.findIndex((other) => sameOutfit(other, outfit)) === place)
}

// Before there were difficulties, a save held a single list: those levels were won at the easiest.
const parseStars = (stored: unknown): Progress['stars'] => {
  const lists: Record<string, unknown> = Array.isArray(stored) ? { easy: stored.map((stars) => whole(stars, 3) || 1) } : Object(stored)
  const stars = { ...NO_STARS }
  for (const id of DIFFICULTY_IDS) {
    const list = lists[id]
    if (!Array.isArray(list)) continue
    const counts = list.slice(0, LEVEL_COUNT).map((count: unknown) => whole(count, 3))
    const gap = counts.indexOf(0)
    stars[id] = gap < 0 ? counts : counts.slice(0, gap)
  }
  return stars
}

export const parseProgress = (text: string | null): Progress => {
  try {
    const stored = JSON.parse(text ?? 'null')
    if (!stored?.stars) return FRESH
    const upgrades = { ...NO_UPGRADES }
    for (const id of UPGRADE_IDS) upgrades[id] = whole(stored.upgrades?.[id], UPGRADE_STEPS)
    const wardrobe = parseWardrobe(stored.wardrobe)
    return {
      stars: parseStars(stored.stars),
      difficulty: DIFFICULTY_IDS.includes(stored.difficulty) ? stored.difficulty : 'easy',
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

type Reached = Pick<Progress, 'stars' | 'difficulty'>

const wonAt = ({ stars, difficulty }: Reached) => stars[difficulty].length

export const nextLevel = (progress: Reached) => Math.min(LEVEL_COUNT, wonAt(progress) + 1)
export const isUnlocked = (progress: Reached, id: number) => id <= wonAt(progress) + 1

// Whatever the difficulty: a level pays in full only once.
const wonAnywhere = ({ stars }: Pick<Progress, 'stars'>, id: number) => Object.values(stars).some((list) => list.length >= id)

export const chooseDifficulty = (difficulty: DifficultyId) => useProgress.setState({ difficulty })

export interface Reward {
  stars: number
  coins: number
}

export const recordOutcome = (level: Level, outcome: Outcome): Reward => {
  const progress = useProgress.getState()
  const { difficulty } = progress
  const coins = progress.coins + coinsFor(level.id, outcome, wonAnywhere(progress, level.id), progress.upgrades, difficulty)
  const stars = starsFor(level, outcome)
  const reward = { stars, coins: coins - progress.coins }
  // A level opened with a development link may skip the ones before it: it then leaves no trace.
  if (!outcome.won || !isUnlocked(progress, level.id)) {
    useProgress.setState({ coins })
    return reward
  }
  const list = [...progress.stars[difficulty]]
  list[level.id - 1] = Math.max(stars, list[level.id - 1] ?? 0)
  useProgress.setState({ stars: { ...progress.stars, [difficulty]: list }, coins })
  return reward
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

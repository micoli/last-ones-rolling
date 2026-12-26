export const MODEL_IDS = ['infantry', 'paratrooper', 'commando', 'adventurer'] as const
export type ModelId = (typeof MODEL_IDS)[number]

export const GENDER_IDS = ['woman', 'man'] as const
export type GenderId = (typeof GENDER_IDS)[number]

export const MODEL_PRICES: Record<ModelId, number> = { infantry: 10_000, paratrooper: 15_000, commando: 20_000, adventurer: 50_000 }

// None of them comes close to the green of the zombies: the squad must stand out at a glance.
export const COLORS = {
  porcelain: '#f6d3bd',
  peach: '#e9b08a',
  honey: '#cf9166',
  bronze: '#a86c43',
  chestnut: '#7a4a2b',
  ebony: '#4d2e1d',
  sand: '#d2b684',
  khaki: '#a08a5b',
  drab: '#5c5632',
  slate: '#4a5362',
  navy: '#24365a',
  azure: '#4a90d9',
  black: '#24262b',
  grey: '#8d949e',
  white: '#e9ecef',
  rust: '#a3492b',
  burgundy: '#6d2434',
} as const
export type ColorId = keyof typeof COLORS

export const PART_IDS = ['skin', 'top', 'trousers', 'helmet'] as const
export type PartId = (typeof PART_IDS)[number]

const CLOTH = ['drab', 'khaki', 'sand', 'slate', 'navy', 'black', 'grey', 'white', 'rust', 'burgundy'] as const

export const PALETTES: Record<PartId, readonly ColorId[]> = {
  skin: ['porcelain', 'peach', 'honey', 'bronze', 'chestnut', 'ebony'],
  top: CLOTH,
  trousers: CLOTH,
  helmet: ['drab', 'khaki', 'sand', 'slate', 'black', 'white', 'azure', 'burgundy'],
}

export type Outfit = { model: ModelId; gender: GenderId } & Record<PartId, ColorId>

export const FIRST_OUTFIT: Outfit = {
  model: 'infantry',
  gender: 'woman',
  skin: 'honey',
  top: 'khaki',
  trousers: 'drab',
  helmet: 'drab',
}

// Models sold as they are, without a choice of gender or colours.
export const FIXED_OUTFITS: Partial<Record<ModelId, Outfit>> = {
  adventurer: { model: 'adventurer', gender: 'woman', skin: 'peach', top: 'white', trousers: 'black', helmet: 'black' },
}

export const sameOutfit = (one: Outfit, other: Outfit) =>
  one.model === other.model && one.gender === other.gender && PART_IDS.every((part) => one[part] === other[part])

const oneOf = <T>(values: readonly T[], value: unknown) => values.includes(value as T)

export const isOutfit = (value: unknown): value is Outfit => {
  if (typeof value !== 'object' || value === null) return false
  const outfit = value as Partial<Outfit>
  if (!oneOf(MODEL_IDS, outfit.model) || !oneOf(GENDER_IDS, outfit.gender)) return false
  if (!PART_IDS.every((part) => oneOf(PALETTES[part], outfit[part]))) return false
  const fixed = FIXED_OUTFITS[outfit.model!]
  return !fixed || sameOutfit(fixed, outfit as Outfit)
}

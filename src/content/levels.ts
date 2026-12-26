import packs from 'virtual:level-packs'
import { LEVELS_PER_PACK } from './rules.ts'
import type { Level } from './types.ts'

export const loadLevel = async (id: number): Promise<Level> => {
  const pack = await packs[Math.floor((id - 1) / LEVELS_PER_PACK)]?.()
  const level = pack?.default.find((candidate) => candidate.id === id)
  if (!level) throw new Error(`No level ${id}`)
  return level
}

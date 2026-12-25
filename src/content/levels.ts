import type { Level } from './types.ts'

const files = import.meta.glob<Level>('./levels/*.json', { eager: true, import: 'default' })

const LEVELS = new Map(Object.values(files).map((level) => [level.id, level]))

export const levelAt = (id: number): Level => {
  const level = LEVELS.get(id)
  if (!level) throw new Error(`No level ${id}`)
  return level
}

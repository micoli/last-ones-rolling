import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { levelSchema } from '../../src/content/schema.ts'
import type { Level } from '../../src/content/types.ts'

const DIRECTORY = resolve(import.meta.dirname, '../../src/content/levels')

export const levelFile = (id: number) => resolve(DIRECTORY, `${String(id).padStart(3, '0')}.json`)

export const readLevel = (id: number): Level | null => {
  const file = levelFile(id)
  return existsSync(file) ? levelSchema.parse(JSON.parse(readFileSync(file, 'utf8'))) : null
}

// Read without the schema: a change of format must not stop the levels from being written again.
export const isLocked = (id: number) => existsSync(levelFile(id)) && JSON.parse(readFileSync(levelFile(id), 'utf8')).locked === true

// One item per line: a level reads from top to bottom, and its changes stay readable.
export const writeLevel = (level: Level) => {
  const { items, ...rest } = levelSchema.parse(level)
  const head = Object.entries(rest).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
  const lines = items.map((item) => `    ${JSON.stringify(item)}`)
  writeFileSync(levelFile(level.id), `{\n${head.join(',\n')},\n  "items": [\n${lines.join(',\n')}\n  ]\n}\n`)
}

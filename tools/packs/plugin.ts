import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { LEVELS_PER_PACK } from '../../src/content/rules.ts'

const DIRECTORY = resolve(import.meta.dirname, '../../src/content/levels')
const LIST = 'virtual:level-packs'
const PACK = 'virtual:level-pack/'

const packOf = (file: string) => Math.floor((Number.parseInt(file, 10) - 1) / LEVELS_PER_PACK)

const levelFiles = () => readdirSync(DIRECTORY).filter((file) => file.endsWith('.json'))

// One file per level is easy to edit, but thousands are slow to download: the game loads them by the hundred.
export const levelPacks = (): Plugin => ({
  name: 'level-packs',
  resolveId: (id) => (id === LIST || id.startsWith(PACK) ? `\0${id}` : undefined),
  load(id) {
    if (id === `\0${LIST}`) {
      const packs = [...new Set(levelFiles().map(packOf))].sort((a, b) => a - b)
      return `export default {${packs.map((pack) => `${pack}: () => import('${PACK}${pack}')`).join(',')}}`
    }
    if (!id.startsWith(`\0${PACK}`)) return
    const pack = Number(id.slice(PACK.length + 1))
    const files = levelFiles().filter((file) => packOf(file) === pack)
    for (const file of files) this.addWatchFile(resolve(DIRECTORY, file))
    const levels = files.map((file) => JSON.parse(readFileSync(resolve(DIRECTORY, file), 'utf8')))
    return { code: `export default JSON.parse(${JSON.stringify(JSON.stringify(levels))})`, map: { mappings: '' } }
  },
})

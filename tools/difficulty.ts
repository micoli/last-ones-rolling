import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { MOST_TRIES, triesToWin } from '../src/bots/prove.ts'
import { DIFFICULTY_IDS } from '../src/content/difficulty.ts'
import { LEVEL_COUNT } from '../src/content/rules.ts'
import { readLevel } from './levels/files.ts'

const row = (cells: (string | number)[]) => cells.map((cell) => String(cell).padEnd(9)).join(' ')

// Tries that a player with every upgrade needs to win, for each difficulty.
const measure = (id: number) => {
  const level = readLevel(id)
  if (!level) return null
  return row([id, ...DIFFICULTY_IDS.map((difficulty) => triesToWin(level, difficulty) ?? `>${MOST_TRIES}`)])
}

// npm run difficulty [first] [last]
const start = () => {
  const [first = 1, last = LEVEL_COUNT] = process.argv.slice(2).map(Number)
  const queue = Array.from({ length: last - first + 1 }, (_, index) => first + index)
  const lines = new Map<number, string | null>()
  process.on('exit', () => {
    console.log(row(['level', ...DIFFICULTY_IDS]))
    for (const [, line] of [...lines].sort(([a], [b]) => a - b)) if (line) console.log(line)
  })
  for (let index = 0; index < availableParallelism() - 1; index++) {
    const worker = new Worker(new URL(import.meta.url))
    const feed = () => {
      const id = queue.shift()
      if (id === undefined) return void worker.terminate()
      worker.postMessage(id)
    }
    worker.on('message', ({ id, line }: { id: number; line: string | null }) => {
      lines.set(id, line)
      feed()
    })
    feed()
  }
}

if (isMainThread) start()
else parentPort!.on('message', (id: number) => parentPort!.postMessage({ id, line: measure(id) }))

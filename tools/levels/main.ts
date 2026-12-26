import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { LEVEL_COUNT } from '../../src/content/rules.ts'
import { calibrate, expectedWins } from './calibrate.ts'
import { isLocked, writeLevel } from './files.ts'

const percent = (share: number) => `${Math.round(share * 100)}%`

const FAILED = 'FAILED'

const make = (id: number) => {
  if (isLocked(id)) return `${id}: locked, left alone`
  const { level, wins } = calibrate(id)
  writeLevel(level)
  return `${id}: ${level.length} m, clumsy wins ${percent(wins)} for ${percent(expectedWins(id))}, stars ${level.stars.join('/')}`
}

// One level that cannot be made must not stop the thousands that follow.
const attempt = (id: number) => {
  try {
    return make(id)
  } catch (error) {
    return `${id}: ${FAILED}, ${error}`
  }
}

// `12` for one level, `201-300` for a range.
const idsOf = (words: string) => {
  const [first, last = first] = words.split('-').map(Number)
  return Array.from({ length: last! - first! + 1 }, (_, index) => first! + index)
}

const start = () => {
  const asked = process.argv.slice(2).flatMap(idsOf)
  // The last levels take the longest: they go first.
  const queue = asked.length > 0 ? asked : Array.from({ length: LEVEL_COUNT }, (_, index) => LEVEL_COUNT - index)
  for (let index = 0; index < Math.min(queue.length, availableParallelism() - 1); index++) {
    const worker = new Worker(new URL(import.meta.url), { workerData: true })
    const next = () => {
      const id = queue.shift()
      if (id === undefined) return void worker.terminate()
      worker.postMessage(id)
    }
    worker.on('message', (line: string) => {
      console.log(line)
      if (line.includes(FAILED)) process.exitCode = 1
      next()
    })
    worker.on('error', (error) => {
      console.error(error)
      process.exitCode = 1
    })
    next()
  }
}

if (isMainThread) start()
else if (workerData) parentPort!.on('message', (id: number) => parentPort!.postMessage(attempt(id)))

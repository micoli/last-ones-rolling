import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { brokenPromises } from '../src/bots/promises.ts'
import { LEVEL_COUNT } from '../src/content/rules.ts'
import { readLevel } from './levels/files.ts'

const prove = (id: number) => {
  try {
    const level = readLevel(id)
    return level ? brokenPromises(level) : ['it does not exist']
  } catch (error) {
    return [String(error)]
  }
}

// npm run prove [share/shares], for instance 2/4 for the second quarter of the levels
const start = () => {
  const [share = 1, shares = 1] = (process.argv[2] ?? '1/1').split('/').map(Number)
  if (!(share >= 1 && share <= shares)) throw new Error('Expected a share such as 2/4')
  const queue = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1).filter((id) => id % shares === share - 1)
  const total = queue.length
  let proved = 0
  process.on('exit', () => {
    console.log(`${proved} levels proved out of ${total}`)
    if (proved < total) process.exitCode = 1
  })
  for (let index = 0; index < availableParallelism(); index++) {
    const worker = new Worker(new URL(import.meta.url))
    const feed = () => {
      const id = queue.shift()
      if (id === undefined) return void worker.terminate()
      worker.postMessage(id)
    }
    worker.on('message', ({ id, broken }: { id: number; broken: string[] }) => {
      if (broken.length === 0) proved++
      for (const promise of broken) console.error(`Level ${id}: ${promise}`)
      feed()
    })
    feed()
  }
}

if (isMainThread) start()
else parentPort!.on('message', (id: number) => parentPort!.postMessage({ id, broken: prove(id) }))

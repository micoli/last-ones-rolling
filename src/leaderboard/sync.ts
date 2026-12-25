import { useProgress } from '../progress/store.ts'
import { cleanName, sameStandings, standingsOf } from './entry.ts'
import { useLeaderboardPreferences } from './preferences.ts'
import type { Room } from './room.ts'
import { loadSigner, type Signer } from './signature.ts'
import { keep, receive, useLeaderboard } from './store.ts'

// Lets the player finish typing their name.
const SETTLE_MS = 800

let signer: Promise<Signer> | null = null
let room: Room | null = null
let running = false
let stale = false

const publish = async () => {
  signer ??= loadSigner()
  const { id, sign } = await signer
  if (useLeaderboard.getState().selfId !== id) useLeaderboard.setState({ selfId: id })
  const name = cleanName(useLeaderboardPreferences.getState().name)
  const standings = standingsOf(useProgress.getState().stars)
  const held = useLeaderboard.getState().entries[id]
  if (held && held.name === name && sameStandings(held.standings, standings)) return
  // A clock set back must not make the new entry look older.
  const entry = await sign({ name, standings, at: Math.max(Date.now(), (held?.at ?? 0) + 1) })
  keep([entry])
  room?.share([entry])
}

const update = async () => {
  const { joined, name } = useLeaderboardPreferences.getState()
  if (!joined || !cleanName(name)) {
    room?.leave()
    room = null
    return
  }
  await publish()
  if (room) return
  const { openRoom } = await import('./room.ts')
  room = openRoom({ known: () => Object.values(useLeaderboard.getState().entries), received: (message) => void receive(message) })
}

// One update at a time: a change made meanwhile is seen by the next one.
const run = async () => {
  stale = true
  if (running) return
  running = true
  while (stale) {
    stale = false
    // The leaderboard is a bonus: the game goes on without it.
    await update().catch(() => {})
  }
  running = false
}

export const watchLeaderboard = () => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const settle = () => {
    clearTimeout(timer)
    timer = setTimeout(run, SETTLE_MS)
  }
  useLeaderboardPreferences.subscribe(settle)
  useProgress.subscribe(({ stars }, before) => {
    if (stars !== before.stars) settle()
  })
  addEventListener('online', settle)
  settle()
}

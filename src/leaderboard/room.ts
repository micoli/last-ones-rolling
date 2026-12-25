import { joinRoom, scale } from '@trystero-p2p/mqtt'
import type { Entry } from './entry.ts'

const APP_ID = import.meta.env.DEV ? 'last-ones-rolling.dev' : 'last-ones-rolling'

export interface Room {
  share: (entries: Entry[]) => void
  leave: () => void
}

interface RoomHandlers {
  // What a newly met player is told.
  known: () => Entry[]
  received: (message: unknown) => void
}

export const openRoom = ({ known, received }: RoomHandlers): Room => {
  const room = joinRoom({ appId: APP_ID, identity: 'none', use: [scale()] }, 'leaderboard')
  const action = room.makeAction<Entry[]>('entries')
  // A player can leave while being written to: they will be told again next time.
  const send = (entries: Entry[], target?: string) => void action.send(entries, { target }).catch(() => {})
  action.onMessage(received)
  room.onPeerJoin(({ peerId }) => send(known(), peerId))
  return { share: (entries) => send(entries), leave: () => void room.leave().catch(() => {}) }
}

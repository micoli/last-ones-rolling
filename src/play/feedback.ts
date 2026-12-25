import { playSound } from '../audio/player.ts'
import { vibrate } from '../audio/preferences.ts'
import type { SimEvent } from '../sim/world.ts'

const gateSound = (event: Extract<SimEvent, { type: 'gatePassed' }>) => {
  if (event.gained < 0) return 'penalty'
  return event.op === 'mul' ? 'multiply' : 'gain'
}

// What the player hears and feels.
export const giveFeedback = (events: SimEvent[]) => {
  for (const event of events) {
    if (event.type === 'shot') playSound(event.weapon, 0.35)
    if (event.type === 'zombieKilled') playSound('splat', 0.5)
    if (event.type === 'blast') playSound('blast', 0.5)
    if (event.type === 'aimed') playSound('aim', 0.6)
    if (event.type === 'roundFired') playSound('round', 0.5)
    if (event.type === 'gateCharged') playSound('charge', 0.6)
    if (event.type === 'crateBroken') playSound('crate')
    if (event.type === 'weaponTaken') playSound('weapon')
    if (event.type === 'vehicleTaken') playSound('engine')
    if (event.type === 'vehicleHit') playSound('clang', 0.6)
    if (event.type === 'vehicleBroken') playSound('blast')
    if (event.type === 'roadblockBroken') playSound('crate')
    if (event.type === 'crashed') {
      playSound('strike')
      vibrate([80, 40, 160])
    }
    if (event.type === 'bossWarned') playSound('warning')
    if (event.type === 'survivorKilled') {
      playSound('fallen', 0.7)
      vibrate(12)
    }
    if (event.type === 'gatePassed') {
      playSound(gateSound(event))
      vibrate(20)
    }
    if (event.type === 'bossStruck') {
      playSound('strike')
      vibrate(60)
    }
    if (event.type === 'bossKilled') {
      playSound('strike')
      vibrate([80, 40, 160])
    }
    if (event.type === 'won') playSound('won')
    if (event.type === 'lost') playSound('lost')
  }
}

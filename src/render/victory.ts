import { RUN_SPEED } from '../content/rules.ts'

// Any further, the arch would hide the front of a large squad.
const COAST = 1.5
const TURN_SECONDS = 0.35
const HOP = 0.38
const HOP_PACE = 6

const smooth = (value: number) => {
  const share = Math.min(1, Math.max(0, value))
  return share * share * (3 - 2 * share)
}

// Metres covered since the win: the squad leaves at full speed and slows to a halt.
export const coast = (seconds: number) => COAST * (1 - Math.exp((-RUN_SPEED * seconds) / COAST))

// Each survivor turns to the camera in its own time, then jumps for joy. `cheer` goes from 0, running, to 1, arms up.
export const rejoice = (id: number, seconds: number) => {
  const delay = 0.3 + ((id * 7) % 10) * 0.035
  const cheer = smooth((seconds - delay) / TURN_SECONDS)
  const facing = Math.PI + ((id % 5) - 2) * 0.14
  return {
    cheer,
    facing: cheer * (id % 2 ? facing : facing - 2 * Math.PI),
    hop: cheer * Math.abs(Math.sin(seconds * HOP_PACE + id * 1.7)) * HOP,
  }
}

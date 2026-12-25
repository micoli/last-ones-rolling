import type { Voice } from './synth.ts'

const note = (hz: number, seconds: number, gain: number, attack = 0.02): Voice => ({
  from: hz,
  to: hz,
  seconds,
  wave: 'sine',
  gain,
  attack,
})
const slide = (from: number, to: number, seconds: number, gain: number, wave: Voice['wave'] = 'sine'): Voice => ({
  from,
  to,
  seconds,
  wave,
  gain,
  attack: 0.01,
})
const noise = (seconds: number, gain: number, attack = 0.01): Voice => ({ from: 0, to: 0, seconds, wave: 'noise', gain, attack })

export const SOUNDS = {
  click: [slide(700, 420, 0.05, 0.3)],
  pistol: [noise(0.05, 0.16), slide(520, 140, 0.07, 0.25)],
  smg: [noise(0.035, 0.12), slide(700, 220, 0.045, 0.18)],
  shotgun: [noise(0.13, 0.3), slide(260, 60, 0.14, 0.35)],
  minigun: [noise(0.03, 0.12), slide(420, 180, 0.04, 0.2)],
  flamethrower: [noise(0.16, 0.13, 0.4)],
  rocket: [noise(0.28, 0.14, 0.2), slide(180, 420, 0.25, 0.14)],
  splat: [noise(0.06, 0.16), slide(300, 90, 0.08, 0.22)],
  blast: [noise(0.35, 0.34), slide(140, 38, 0.4, 0.55)],
  fallen: [slide(480, 170, 0.16, 0.26)],
  aim: [slide(1200, 1500, 0.09, 0.12, 'square')],
  round: [noise(0.05, 0.22), slide(340, 90, 0.08, 0.26)],
  charge: [slide(880, 1320, 0.06, 0.12)],
  gain: [note(587, 0.14, 0.24), note(880, 0.3, 0.26, 0.35)],
  multiply: [note(587, 0.14, 0.22), note(880, 0.26, 0.24, 0.3), note(1175, 0.45, 0.24, 0.45)],
  penalty: [slide(300, 130, 0.34, 0.24, 'square')],
  crate: [noise(0.2, 0.32), slide(220, 80, 0.18, 0.4)],
  weapon: [note(440, 0.1, 0.24), note(660, 0.2, 0.24, 0.4), noise(0.05, 0.14)],
  engine: [slide(70, 150, 0.7, 0.5, 'square'), noise(0.6, 0.18, 0.3)],
  clang: [noise(0.05, 0.2), slide(420, 300, 0.12, 0.26, 'square')],
  warning: [slide(620, 620, 0.12, 0.16, 'square')],
  strike: [noise(0.4, 0.42), slide(100, 30, 0.5, 0.7)],
  tick: [note(660, 0.1, 0.28)],
  buy: [note(988, 0.12, 0.2), note(1318, 0.3, 0.22, 0.35)],
  won: [note(523, 0.4, 0.2), note(659, 0.6, 0.2, 0.25), note(784, 0.8, 0.22, 0.4), note(1046, 1.2, 0.24, 0.5)],
  lost: [slide(330, 311, 0.4, 0.22), slide(262, 247, 0.8, 0.22), slide(196, 165, 1.2, 0.26)],
} satisfies Record<string, readonly Voice[]>

export type SoundId = keyof typeof SOUNDS

import { COLORS, type Outfit } from '../../content/outfits.ts'
import type { WeaponId } from '../../content/types.ts'
import { assemble, attach, ball, box, tube } from '../shapes.ts'
import { WEAPON_PARTS } from './weapons.ts'

const BOOT = '#4a2d1a'
const BELT = '#6b4423'
const HAIR = '#4a2a18'
const HIP: [number, number] = [0.42, 0]
const SHOULDER: [number, number] = [0.7, 0]

const leg = (side: -1 | 1, skin: string, shorts: string) => {
  const swing = { limb: side < 0 ? 'leftLeg' : 'rightLeg', joint: HIP } as const
  const x = side * 0.09
  return [
    box(0.12, 0.42, 0.15, { at: [x, 0.21, 0], color: skin, ...swing }),
    box(0.155, 0.15, 0.2, { at: [x, 0.365, 0], color: shorts, ...swing }),
    box(0.145, 0.17, 0.23, { at: [x, 0.085, -0.02], color: BOOT, ...swing }),
  ]
}

const torso = (skin: string, top: string, shorts: string) => [
  box(0.31, 0.1, 0.22, { at: [0, 0.45, 0], color: shorts, taper: 0.92 }),
  box(0.3, 0.04, 0.22, { at: [0, 0.5, 0], color: BELT }),
  box(0.23, 0.14, 0.18, { at: [0, 0.58, 0], color: top, taper: 1.12 }),
  box(0.27, 0.13, 0.2, { at: [0, 0.71, 0], color: top, taper: 1.05 }),
  ...[-0.075, 0.075].map((x) => tube(0.055, 0.095, 0.11, { at: [x, 0.7, -0.14], color: top, turn: [-Math.PI / 2, 0, 0] })),
  box(0.3, 0.06, 0.18, { at: [0, 0.8, 0], color: skin, taper: 0.7 }),
  ...[-0.09, 0.09].map((x) => box(0.045, 0.07, 0.2, { at: [x, 0.8, 0], color: top })),
]

// Loose hair down to the waist: from behind, it is what sets her apart.
const hair = () => [
  box(0.3, 0.12, 0.3, { at: [0, 1.09, 0.015], color: HAIR, taper: 0.8 }),
  box(0.3, 0.26, 0.1, { at: [0, 0.95, 0.13], color: HAIR }),
  box(0.11, 0.32, 0.08, { at: [0, 0.68, 0.17], color: HAIR, taper: 1.5, turn: [-0.12, 0, 0] }),
  ...[-0.145, 0.145].map((x) => box(0.035, 0.26, 0.18, { at: [x, 0.94, 0.03], color: HAIR })),
]

// Same size and pose as a road worker: facing -z.
export const adventurerGeometry = (weapon: WeaponId, outfit: Outfit) => {
  const [skin, top, shorts] = [COLORS[outfit.skin], COLORS[outfit.top], COLORS[outfit.trousers]]
  return assemble([
    ...leg(-1, skin, shorts),
    ...leg(1, skin, shorts),
    ...torso(skin, top, shorts),
    box(0.09, 0.1, 0.36, { at: [-0.19, 0.7, -0.14], color: skin, turn: [0, -0.35, 0], limb: 'leftHand', joint: SHOULDER }),
    box(0.09, 0.1, 0.36, { at: [0.2, 0.7, -0.14], color: skin, limb: 'rightHand', joint: SHOULDER }),
    ball(0.07, { at: [-0.08, 0.68, -0.34], color: skin, limb: 'leftHand', joint: SHOULDER }, 0),
    ball(0.07, { at: [0.2, 0.68, -0.34], color: skin, limb: 'rightHand', joint: SHOULDER }, 0),
    box(0.25, 0.24, 0.25, { at: [0, 0.95, 0], color: skin, taper: 0.94 }),
    ...hair(),
    ...WEAPON_PARTS[weapon]().map((part) => attach(part.translate(0.14, 0.72, -0.34), 'rightHand', SHOULDER)),
  ])
}

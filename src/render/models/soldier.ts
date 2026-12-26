import { COLORS, type ModelId, type Outfit } from '../../content/outfits.ts'
import type { WeaponId } from '../../content/types.ts'
import { assemble, attach, ball, box, tube } from '../shapes.ts'
import { adventurerGeometry } from './adventurer.ts'
import { WEAPON_PARTS } from './weapons.ts'

const BOOT = '#2b221c'
const HAIR = '#3a2418'
const WEB = '#3b3a30'
const METAL = '#565e69'
const HIP: [number, number] = [0.42, 0]
const SHOULDER: [number, number] = [0.7, 0]

interface Paint {
  skin: string
  top: string
  trousers: string
  helmet: string
}

// What sets a model apart is mostly on its back: that is what the player sees.
const GEAR: Record<Exclude<ModelId, 'adventurer'>, (paint: Paint) => ReturnType<typeof box>[]> = {
  infantry: ({ helmet }) => [
    ball(0.21, { at: [0, 1.08, 0], color: helmet }),
    tube(0.23, 0.25, 0.04, { at: [0, 1.04, -0.01], color: helmet }),
    box(0.3, 0.28, 0.14, { at: [0, 0.66, 0.2], color: WEB }),
    tube(0.06, 0.06, 0.36, { at: [0, 0.85, 0.2], color: '#8a7d5a', turn: [0, 0, Math.PI / 2] }, 7),
  ],
  paratrooper: ({ helmet }) => [
    ball(0.2, { at: [0, 1.09, 0], color: helmet }),
    box(0.36, 0.05, 0.06, { at: [0, 1.06, -0.14], color: '#15181d' }),
    box(0.42, 0.46, 0.22, { at: [0, 0.66, 0.24], color: '#6b6a4a', taper: 0.86 }),
    box(0.08, 0.46, 0.24, { at: [-0.12, 0.66, 0.25], color: WEB, taper: 0.9 }),
    box(0.08, 0.46, 0.24, { at: [0.12, 0.66, 0.25], color: WEB, taper: 0.9 }),
    box(0.1, 0.08, 0.05, { at: [0, 0.74, 0.37], color: '#e2572b' }),
  ],
  commando: ({ helmet }) => [
    box(0.32, 0.17, 0.33, { at: [0, 1.11, 0], color: helmet, taper: 0.78 }),
    tube(0.045, 0.045, 0.14, { at: [-0.06, 1.2, -0.17], color: '#15181d', turn: [Math.PI / 2, 0, 0] }, 6),
    tube(0.045, 0.045, 0.14, { at: [0.06, 1.2, -0.17], color: '#15181d', turn: [Math.PI / 2, 0, 0] }, 6),
    box(0.06, 0.12, 0.14, { at: [-0.18, 0.98, 0], color: '#15181d' }),
    box(0.06, 0.12, 0.14, { at: [0.18, 0.98, 0], color: '#15181d' }),
    box(0.26, 0.34, 0.12, { at: [0, 0.64, 0.19], color: '#15181d' }),
    tube(0.012, 0.012, 0.6, { at: [-0.1, 1.05, 0.22], color: METAL }, 4),
    box(0.2, 0.09, 0.2, { at: [-0.25, 0.82, 0], color: helmet }),
    box(0.2, 0.09, 0.2, { at: [0.25, 0.82, 0], color: helmet }),
  ],
}

const torso = ({ top }: Paint, slim: boolean) => {
  if (!slim) return [box(0.42, 0.42, 0.27, { at: [0, 0.62, 0], color: top, taper: 1.16 })]
  return [
    box(0.29, 0.2, 0.22, { at: [0, 0.52, 0], color: top, taper: 0.9 }),
    box(0.27, 0.22, 0.22, { at: [0, 0.72, 0], color: top, taper: 1.25 }),
  ]
}

const ponytail = () => [
  box(0.11, 0.1, 0.12, { at: [0, 0.98, 0.18], color: HAIR }),
  box(0.09, 0.26, 0.08, { at: [0, 0.84, 0.35], color: HAIR, taper: 1.3, turn: [-0.35, 0, 0] }),
]

// Same size and pose as a road worker: facing -z.
export const soldierGeometry = (weapon: WeaponId, outfit: Outfit) => {
  const { model } = outfit
  if (model === 'adventurer') return adventurerGeometry(weapon, outfit)
  const paint = {
    skin: COLORS[outfit.skin],
    top: COLORS[outfit.top],
    trousers: COLORS[outfit.trousers],
    helmet: COLORS[outfit.helmet],
  }
  const slim = outfit.gender === 'woman'
  const leg = slim ? 0.13 : 0.16
  const reach = slim ? 0.19 : 0.24
  return assemble([
    ...(['leftLeg', 'rightLeg'] as const).flatMap((limb) => {
      const x = limb === 'leftLeg' ? -0.1 : 0.1
      return [
        box(leg, 0.42, 0.18, { at: [x, 0.21, 0], color: paint.trousers, limb, joint: HIP }),
        box(leg + 0.02, 0.15, 0.25, { at: [x, 0.075, -0.02], color: BOOT, limb, joint: HIP }),
      ]
    }),
    ...torso(paint, slim),
    box(slim ? 0.32 : 0.45, 0.06, slim ? 0.25 : 0.3, { at: [0, 0.45, 0], color: WEB }),
    box(0.11, 0.12, 0.36, { at: [-reach, 0.7, -0.14], color: paint.top, turn: [0, -0.35, 0], limb: 'leftHand', joint: SHOULDER }),
    box(0.11, 0.12, 0.36, { at: [reach + 0.01, 0.7, -0.14], color: paint.top, limb: 'rightHand', joint: SHOULDER }),
    ball(0.075, { at: [-0.08, 0.68, -0.34], color: paint.skin, limb: 'leftHand', joint: SHOULDER }, 0),
    ball(0.075, { at: [0.22, 0.68, -0.34], color: paint.skin, limb: 'rightHand', joint: SHOULDER }, 0),
    box(0.26, 0.24, 0.26, { at: [0, 0.95, 0], color: paint.skin, taper: 0.94 }),
    ...(slim ? ponytail() : [box(0.27, 0.09, 0.06, { at: [0, 0.93, 0.12], color: HAIR })]),
    ...GEAR[model](paint),
    ...WEAPON_PARTS[weapon]().map((part) => attach(part.translate(0.14, 0.72, -0.34), 'rightHand', SHOULDER)),
  ])
}

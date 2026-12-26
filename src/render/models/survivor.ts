import type { WeaponId } from '../../content/types.ts'
import { assemble, attach, ball, box, tube } from '../shapes.ts'
import { WEAPON_PARTS } from './weapons.ts'

const VEST = '#ff7a1a'
const STRIPE = '#fff3b0'
const OVERALL = '#27406b'
const SKIN = '#e9b08a'
const HELMET = '#ffd21f'
const HIP: [number, number] = [0.42, 0]
const SHOULDER: [number, number] = [0.68, 0]

// A road worker, seen from behind most of the time: facing -z.
export const survivorGeometry = (weapon: WeaponId) =>
  assemble([
    box(0.15, 0.42, 0.18, { at: [-0.1, 0.21, 0], color: OVERALL, limb: 'leftLeg', joint: HIP }),
    box(0.15, 0.42, 0.18, { at: [0.1, 0.21, 0], color: OVERALL, limb: 'rightLeg', joint: HIP }),
    box(0.17, 0.09, 0.26, { at: [-0.1, 0.045, -0.03], color: '#4a2d1a', limb: 'leftLeg', joint: HIP }),
    box(0.17, 0.09, 0.26, { at: [0.1, 0.045, -0.03], color: '#4a2d1a', limb: 'rightLeg', joint: HIP }),
    box(0.4, 0.4, 0.27, { at: [0, 0.61, 0], color: VEST, taper: 1.12 }),
    box(0.43, 0.06, 0.3, { at: [0, 0.52, 0], color: STRIPE }),
    box(0.07, 0.4, 0.31, { at: [-0.13, 0.62, 0], color: STRIPE }),
    box(0.07, 0.4, 0.31, { at: [0.13, 0.62, 0], color: STRIPE }),
    box(0.12, 0.13, 0.36, { at: [-0.22, 0.68, -0.14], color: VEST, turn: [0, -0.35, 0], limb: 'leftHand', joint: SHOULDER }),
    box(0.12, 0.13, 0.36, { at: [0.24, 0.68, -0.14], color: VEST, limb: 'rightHand', joint: SHOULDER }),
    ball(0.075, { at: [-0.08, 0.68, -0.34], color: SKIN, limb: 'leftHand', joint: SHOULDER }, 0),
    ball(0.075, { at: [0.22, 0.68, -0.34], color: SKIN, limb: 'rightHand', joint: SHOULDER }, 0),
    box(0.26, 0.24, 0.26, { at: [0, 0.95, 0], color: SKIN, taper: 0.94 }),
    tube(0.13, 0.19, 0.16, { at: [0, 1.12, 0], color: HELMET }),
    tube(0.22, 0.22, 0.035, { at: [0, 1.04, -0.03], color: HELMET }),
    box(0.05, 0.06, 0.34, { at: [0, 1.17, 0], color: '#f0a800' }),
    ...WEAPON_PARTS[weapon]().map((part) => attach(part.translate(0.14, 0.72, -0.34), 'rightHand', SHOULDER)),
  ])

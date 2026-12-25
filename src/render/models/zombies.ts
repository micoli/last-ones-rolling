import type { ZombieId } from '../../content/types.ts'
import { assemble, ball, box, tube } from '../shapes.ts'

const EYE = '#fff7c2'
const PUPIL = '#d1201a'

interface Look {
  skin: string
  shirt: string
  trousers: string
  hair?: string
}

const eyes = (y: number, z: number, gap = 0.08, size = 0.075) => [
  box(size, size, 0.04, { at: [-gap, y, z], color: EYE }),
  box(size, size * 1.2, 0.04, { at: [gap, y, z], color: EYE }),
  box(size * 0.45, size * 0.45, 0.05, { at: [-gap, y, z + 0.01], color: PUPIL }),
  box(size * 0.45, size * 0.45, 0.05, { at: [gap, y, z + 0.01], color: PUPIL }),
]

const HIP: [number, number] = [0.42, 0]
const SHOULDER: [number, number] = [0.76, 0]

const shambler = ({ skin, shirt, trousers, hair = '#2e2a26' }: Look, lean = 0) => [
  box(0.15, 0.42, 0.17, { at: [-0.1, 0.21, 0], color: trousers, limb: 'leftLeg', joint: HIP }),
  box(0.15, 0.3, 0.17, { at: [0.1, 0.27, 0], color: trousers, limb: 'rightLeg', joint: HIP }),
  box(0.12, 0.12, 0.2, { at: [0.1, 0.06, 0.02], color: skin, limb: 'rightLeg', joint: HIP }),
  box(0.4, 0.4, 0.25, { at: [0, 0.61, lean * 0.1], color: shirt, taper: 1.1 }),
  box(0.14, 0.12, 0.27, { at: [0.12, 0.48, lean * 0.1], color: skin }),
  box(0.12, 0.12, 0.46, { at: [-0.26, 0.76, 0.2], color: shirt, limb: 'leftArm', joint: SHOULDER }),
  box(0.11, 0.11, 0.18, { at: [-0.26, 0.76, 0.48], color: skin, limb: 'leftArm', joint: SHOULDER }),
  box(0.12, 0.12, 0.3, { at: [0.26, 0.74, 0.14], color: shirt, limb: 'rightArm', joint: SHOULDER }),
  box(0.11, 0.11, 0.32, { at: [0.26, 0.74, 0.4], color: skin, limb: 'rightArm', joint: SHOULDER }),
  box(0.32, 0.3, 0.28, { at: [0, 0.98, lean * 0.2], color: skin, taper: 1.08 }),
  box(0.34, 0.08, 0.3, { at: [0, 1.15, lean * 0.2 - 0.02], color: hair }),
  box(0.18, 0.06, 0.03, { at: [0.02, 0.88, lean * 0.2 + 0.15], color: '#3a1020' }),
  ...eyes(1.01, lean * 0.2 + 0.15),
]

const brute = () => [
  box(0.34, 0.5, 0.38, { at: [-0.27, 0.25, 0], color: '#3b3550', limb: 'leftLeg', joint: [0.5, 0] }),
  box(0.34, 0.5, 0.38, { at: [0.27, 0.25, 0], color: '#3b3550', limb: 'rightLeg', joint: [0.5, 0] }),
  box(1, 0.95, 0.7, { at: [0, 0.95, 0], color: '#4f9150', taper: 1.25 }),
  box(0.7, 0.5, 0.74, { at: [0, 0.75, 0], color: '#d8c9a4', taper: 1.05 }),
  box(0.32, 0.36, 0.9, { at: [-0.76, 1.15, 0.24], color: '#4f9150', limb: 'leftArm', joint: [1.2, 0] }),
  box(0.32, 0.36, 0.9, { at: [0.76, 1.15, 0.24], color: '#4f9150', limb: 'rightArm', joint: [1.2, 0] }),
  box(0.4, 0.42, 0.36, { at: [-0.76, 1.13, 0.74], color: '#3c7440', limb: 'leftArm', joint: [1.2, 0] }),
  box(0.4, 0.42, 0.36, { at: [0.76, 1.13, 0.74], color: '#3c7440', limb: 'rightArm', joint: [1.2, 0] }),
  box(0.46, 0.4, 0.42, { at: [0, 1.6, 0.14], color: '#63a862' }),
  box(0.3, 0.1, 0.05, { at: [0, 1.48, 0.37], color: '#3a1020' }),
  ...eyes(1.64, 0.36, 0.11, 0.09),
]

const bloater = () => [
  box(0.2, 0.3, 0.22, { at: [-0.2, 0.15, 0], color: '#5a4a34', limb: 'leftLeg', joint: [0.32, 0] }),
  box(0.2, 0.3, 0.22, { at: [0.2, 0.15, 0], color: '#5a4a34', limb: 'rightLeg', joint: [0.32, 0] }),
  ball(0.56, { at: [0, 0.8, 0], color: '#c9d63c' }),
  ball(0.17, { at: [-0.34, 1.06, 0.3], color: '#f08a2c' }, 0),
  ball(0.14, { at: [0.38, 0.8, 0.36], color: '#f08a2c' }, 0),
  ball(0.12, { at: [0.05, 0.62, 0.52], color: '#f08a2c' }, 0),
  box(0.15, 0.15, 0.4, { at: [-0.58, 0.85, 0.16], color: '#aebb30', limb: 'leftArm', joint: [0.85, 0] }),
  box(0.15, 0.15, 0.4, { at: [0.58, 0.85, 0.16], color: '#aebb30', limb: 'rightArm', joint: [0.85, 0] }),
  box(0.28, 0.24, 0.26, { at: [0, 1.4, 0.06], color: '#d6e052' }),
  ...eyes(1.42, 0.2, 0.07),
]

const spitter = () => [
  box(0.13, 0.55, 0.15, { at: [-0.1, 0.27, 0], color: '#43305c', limb: 'leftLeg', joint: [0.55, 0] }),
  box(0.13, 0.55, 0.15, { at: [0.1, 0.27, 0], color: '#43305c', limb: 'rightLeg', joint: [0.55, 0] }),
  box(0.36, 0.42, 0.24, { at: [0, 0.76, 0], color: '#8a5bb5', taper: 0.85 }),
  tube(0.08, 0.11, 0.3, { at: [0, 1.08, 0.04], color: '#a77bd0', turn: [0.3, 0, 0] }, 6),
  box(0.09, 0.4, 0.09, { at: [-0.25, 0.74, 0.04], color: '#a77bd0', limb: 'leftArm', joint: [0.92, 0] }),
  box(0.09, 0.4, 0.09, { at: [0.25, 0.74, 0.04], color: '#a77bd0', limb: 'rightArm', joint: [0.92, 0] }),
  box(0.36, 0.3, 0.36, { at: [0, 1.32, 0.12], color: '#a77bd0', taper: 0.85 }),
  tube(0.12, 0.09, 0.12, { at: [0, 1.25, 0.32], color: '#b8ff3d', turn: [Math.PI / 2, 0, 0] }, 7),
  ...eyes(1.42, 0.27, 0.1),
]

const gunner = () => [
  ...shambler({ skin: '#a9c46a', shirt: '#6b6248', trousers: '#4a4436' }),
  box(0.38, 0.16, 0.34, { at: [0, 1.2, 0], color: '#565e45', taper: 0.75 }),
  box(0.42, 0.04, 0.38, { at: [0, 1.12, 0.02], color: '#565e45' }),
  box(0.09, 0.13, 0.72, { at: [0, 0.8, 0.62], color: '#23272e' }),
  tube(0.03, 0.03, 0.36, { at: [0, 0.83, 1.14], color: '#565e69', turn: [Math.PI / 2, 0, 0] }, 6),
  box(0.06, 0.2, 0.09, { at: [0, 0.68, 0.62], color: '#8a4b23' }),
]

export const ZOMBIE_GEOMETRIES: Record<ZombieId, () => ReturnType<typeof assemble>> = {
  walker: () => assemble(shambler({ skin: '#93d864', shirt: '#7d93c4', trousers: '#4b4238' })),
  runner: () => assemble(shambler({ skin: '#9ccf5c', shirt: '#c8323c', trousers: '#2f3a4a', hair: '#c8323c' }, 1)),
  brute: () => assemble(brute()),
  bloater: () => assemble(bloater()),
  spitter: () => assemble(spitter()),
  gunner: () => assemble(gunner()),
}

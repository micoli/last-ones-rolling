import type { BossId } from '../../content/types.ts'
import { assemble, ball, box, ring, tube } from '../shapes.ts'

interface Look {
  skin: string
  cloth: string
  trousers: string
}

// About three metres tall, its face towards +z.
const giant = ({ skin, cloth, trousers }: Look) => [
  box(0.62, 1, 0.66, { at: [-0.5, 0.5, 0], color: trousers, limb: 'leftLeg', joint: [1, 0] }),
  box(0.62, 1, 0.66, { at: [0.5, 0.5, 0], color: trousers, limb: 'rightLeg', joint: [1, 0] }),
  box(0.7, 0.24, 0.95, { at: [-0.5, 0.12, 0.1], color: '#2a211c', limb: 'leftLeg', joint: [1, 0] }),
  box(0.7, 0.24, 0.95, { at: [0.5, 0.12, 0.1], color: '#2a211c', limb: 'rightLeg', joint: [1, 0] }),
  box(1.8, 1.5, 1.15, { at: [0, 1.7, 0], color: cloth, taper: 1.2 }),
  box(0.5, 0.95, 0.55, { at: [-1.35, 2, 0.05], color: cloth, limb: 'leftArm', joint: [2.4, 0] }),
  box(0.5, 0.95, 0.55, { at: [1.35, 2, 0.05], color: cloth, limb: 'rightArm', joint: [2.4, 0] }),
  box(0.54, 0.6, 0.58, { at: [-1.38, 1.3, 0.1], color: skin, limb: 'leftArm', joint: [2.4, 0] }),
  box(0.54, 0.6, 0.58, { at: [1.38, 1.3, 0.1], color: skin, limb: 'rightArm', joint: [2.4, 0] }),
  box(0.95, 0.8, 0.85, { at: [0, 2.85, 0.15], color: skin, taper: 0.92 }),
  box(0.6, 0.16, 0.06, { at: [0, 2.6, 0.59], color: '#3a1020' }),
  box(0.1, 0.12, 0.08, { at: [-0.14, 2.64, 0.6], color: '#fff3d6' }),
  box(0.1, 0.12, 0.08, { at: [0.18, 2.58, 0.6], color: '#fff3d6' }),
  box(0.2, 0.18, 0.06, { at: [-0.22, 2.94, 0.57], color: '#fff7c2' }),
  box(0.2, 0.22, 0.06, { at: [0.22, 2.94, 0.57], color: '#fff7c2' }),
  box(0.09, 0.09, 0.08, { at: [-0.2, 2.92, 0.58], color: '#d1201a' }),
  box(0.09, 0.09, 0.08, { at: [0.2, 2.92, 0.58], color: '#d1201a' }),
]

const FLAT: [number, number, number] = [Math.PI / 2, 0, 0]
const RIGHT = { limb: 'rightArm', joint: [2.4, 0] as [number, number] } as const

export const BOSS_GEOMETRIES: Record<BossId, () => ReturnType<typeof assemble>> = {
  towman: () =>
    assemble([
      ...giant({ skin: '#79b356', cloth: '#e0a312', trousers: '#33415c' }),
      box(0.96, 0.22, 0.95, { at: [0, 3.3, 0.18], color: '#c2321f' }),
      box(0.7, 0.07, 0.4, { at: [0, 3.22, 0.78], color: '#c2321f' }),
      box(0.22, 2.4, 0.22, { at: [0.6, 3, -0.75], color: '#c2321f', turn: [-0.25, 0, 0] }),
      box(0.18, 0.18, 1.7, { at: [0.6, 4.1, -0.1], color: '#c2321f' }),
      tube(0.04, 0.04, 1.3, { at: [0.6, 3.45, 0.7], color: '#8b95a3' }, 5),
      ring(0.24, 0.08, { at: [0.6, 2.65, 0.7], color: '#d7dde5' }, Math.PI * 1.5),
    ]),
  boilerman: () =>
    assemble([
      ...giant({ skin: '#8fae6b', cloth: '#6b3a2a', trousers: '#2f2b2b' }),
      tube(0.98, 0.98, 1.5, { at: [0, 1.75, 0.12], color: '#8a4a2c' }, 10),
      tube(1.02, 1.02, 0.12, { at: [0, 2.3, 0.12], color: '#c88a3a' }, 10),
      tube(1.02, 1.02, 0.12, { at: [0, 1.2, 0.12], color: '#c88a3a' }, 10),
      tube(0.42, 0.42, 0.16, { at: [0, 1.75, 1.08], color: '#ff9a1f', turn: FLAT }, 8),
      box(0.8, 0.07, 0.08, { at: [0, 1.75, 1.18], color: '#241a16' }),
      box(0.07, 0.8, 0.08, { at: [0, 1.75, 1.18], color: '#241a16' }),
      tube(0.2, 0.2, 1.3, { at: [-0.6, 3.1, -0.6], color: '#4a4340' }, 7),
      tube(0.28, 0.2, 0.2, { at: [-0.6, 3.8, -0.6], color: '#2f2b2b' }, 7),
    ]),
  anchor: () =>
    assemble([
      ...giant({ skin: '#6fb3a0', cloth: '#f2f0e6', trousers: '#1f355c' }),
      ...[1.2, 1.55, 1.9, 2.25].map((y) => box(2, 0.13, 1.3, { at: [0, y, 0], color: '#23508f', taper: 1.03 })),
      tube(0.62, 0.5, 0.22, { at: [0, 3.36, 0.12], color: '#f2f0e6' }, 9),
      box(0.18, 2.5, 0.18, { at: [1.55, 1.7, 0.7], color: '#59636f', ...RIGHT }),
      box(1.1, 0.16, 0.16, { at: [1.55, 2.6, 0.7], color: '#59636f', ...RIGHT }),
      ring(0.2, 0.07, { at: [1.55, 3.1, 0.7], color: '#59636f', ...RIGHT }),
      ring(0.72, 0.13, { at: [1.55, 1.15, 0.7], color: '#59636f', turn: [0, 0, Math.PI], ...RIGHT }, Math.PI),
    ]),
  mole: () =>
    assemble([
      ...giant({ skin: '#8a7266', cloth: '#5b4a68', trousers: '#33303c' }),
      tube(0.03, 0.3, 0.75, { at: [0, 2.75, 0.95], color: '#e77f93', turn: FLAT }, 7),
      tube(0.42, 0.62, 0.35, { at: [0, 3.4, 0.12], color: '#ffb81f' }, 8),
      tube(0.16, 0.16, 0.14, { at: [0, 3.42, 0.66], color: '#fffbe0', turn: FLAT }, 8),
      ...[-1, 1].flatMap((side) =>
        [-0.18, 0, 0.18].map((x) =>
          box(0.12, 0.75, 0.16, {
            at: [side * 1.38 + x, 0.8, 0.25],
            color: '#efe6d2',
            taper: 1.4,
            limb: side < 0 ? 'leftArm' : 'rightArm',
            joint: [2.4, 0],
          }),
        ),
      ),
    ]),
  snowplough: () =>
    assemble([
      ...giant({ skin: '#8fc3d6', cloth: '#d9571c', trousers: '#2b3a4d' }),
      box(1.9, 0.14, 1.22, { at: [0, 1.4, 0], color: '#f6f1c8' }),
      box(3.6, 1.15, 0.16, { at: [0, 0.75, 1.35], color: '#ffc21a', turn: [-0.28, 0, 0] }),
      ...[-1.35, -0.45, 0.45, 1.35].map((x) => box(0.28, 1.1, 0.05, { at: [x, 0.77, 1.45], color: '#24262b', turn: [-0.28, 0, 0.35] })),
      box(0.16, 0.16, 1.1, { at: [-0.7, 0.9, 0.8], color: '#4a4f58' }),
      box(0.16, 0.16, 1.1, { at: [0.7, 0.9, 0.8], color: '#4a4f58' }),
      ball(0.34, { at: [0, 3.4, 0.1], color: '#ffffff' }),
      box(1.05, 0.22, 0.95, { at: [0, 3.2, 0.14], color: '#d9571c' }),
      tube(0.14, 0.16, 0.25, { at: [0.75, 2.6, -0.1], color: '#ff9d00' }, 6),
    ]),
  driller: () =>
    assemble([
      ...giant({ skin: '#a8a25a', cloth: '#c98a3a', trousers: '#4a3a2c' }),
      tube(0.5, 0.62, 0.3, { at: [0, 3.38, 0.12], color: '#e8e2d0' }, 9),
      tube(0.72, 0.72, 0.05, { at: [0, 3.25, 0.16], color: '#e8e2d0' }, 9),
      box(0.5, 0.5, 0.9, { at: [1.38, 1.15, 0.55], color: '#c2321f', ...RIGHT }),
      tube(0.34, 0.02, 1.7, { at: [1.38, 1.15, 1.8], color: '#b9c0c9', turn: [-Math.PI / 2, 0, 0], ...RIGHT }, 7),
      ring(0.27, 0.06, { at: [1.38, 1.15, 1.35], color: '#6d7582', ...RIGHT }),
      ring(0.17, 0.05, { at: [1.38, 1.15, 1.85], color: '#6d7582', ...RIGHT }),
      tube(0.35, 0.35, 1.3, { at: [-0.45, 1.9, -0.85], color: '#23272e' }, 8),
      tube(0.35, 0.35, 1.3, { at: [0.45, 1.9, -0.85], color: '#23272e' }, 8),
    ]),
  crane: () =>
    assemble([
      ...giant({ skin: '#7fb0a6', cloth: '#e2a12b', trousers: '#2f3a4a' }),
      box(1.9, 0.16, 1.22, { at: [0, 1.7, 0], color: '#fff3b0' }),
      ball(0.52, { at: [0, 3.2, 0.12], color: '#f4f6f8' }),
      box(0.26, 4, 0.26, { at: [0, 3.2, -0.85], color: '#e2a12b' }),
      box(3.8, 0.24, 0.24, { at: [0.5, 5.1, -0.85], color: '#e2a12b' }),
      ...[-0.8, 0.4, 1.6].map((x) => box(0.1, 0.5, 0.1, { at: [x, 4.9, -0.85], color: '#b87a14', turn: [0, 0, 0.6] })),
      tube(0.04, 0.04, 1.3, { at: [2.1, 4.4, -0.85], color: '#23272e' }, 5),
      box(1.1, 0.8, 1.4, { at: [2.1, 3.4, -0.85], color: '#3f9d8f' }),
    ]),
  logger: () =>
    assemble([
      ...giant({ skin: '#8a9a5c', cloth: '#a3322b', trousers: '#33415c' }),
      ...[1.25, 1.7, 2.15].map((y) => box(2, 0.1, 1.3, { at: [0, y, 0], color: '#2a1f22', taper: 1.03 })),
      ...[-0.5, 0.5].map((x) => box(0.12, 1.5, 1.32, { at: [x, 1.7, 0], color: '#2a1f22', taper: 1.05 })),
      box(0.85, 0.5, 0.3, { at: [0, 2.5, 0.55], color: '#6b3a1f' }),
      box(1, 0.3, 0.9, { at: [0, 3.35, 0.12], color: '#3a4a34' }),
      tube(0.5, 0.5, 3.6, { at: [0, 2.6, -0.95], color: '#7a5636', turn: [0, 0, Math.PI / 2] }, 9),
      ...[-1.82, 1.82].map((x) => tube(0.4, 0.4, 0.05, { at: [x, 2.6, -0.95], color: '#d9b27a', turn: [0, 0, Math.PI / 2] }, 9)),
      box(0.14, 2, 0.14, { at: [1.45, 1.6, 0.7], color: '#8a5a34', ...RIGHT }),
      box(0.12, 0.6, 0.8, { at: [1.45, 2.5, 0.9], color: '#c9d0d8', ...RIGHT }),
    ]),
  sergeant: () =>
    assemble([
      ...giant({ skin: '#9aa86a', cloth: '#5f6446', trousers: '#4a4c36' }),
      box(1.9, 0.18, 1.22, { at: [0, 1.08, 0], color: '#2b2a22' }),
      tube(0.66, 0.6, 0.2, { at: [0, 3.36, 0.1], color: '#7a2230' }, 10),
      box(0.3, 0.26, 0.06, { at: [0.3, 3.4, 0.66], color: '#ffc61a' }),
      ...[-0.6, -0.4, -0.2].map((x, place) =>
        box(0.16, 0.2, 0.05, { at: [x, 2.2, 0.68], color: ['#ffc61a', '#c2321f', '#4a90d9'][place]! }),
      ),
      ...[-1, 1].map((x) => box(0.6, 0.12, 0.6, { at: [x * 1.3, 2.52, 0.05], color: '#ffc61a' })),
      tube(0.34, 0.12, 0.8, { at: [1.38, 1.4, 0.8], color: '#e8ecf0', turn: FLAT, ...RIGHT }, 9),
    ]),
  wrecker: () =>
    assemble([
      ...giant({ skin: '#8a8f86', cloth: '#7a4a3a', trousers: '#3a3438' }),
      box(0.5, 0.5, 1.3, { at: [-1, 2.55, 0], color: '#59636f' }),
      box(0.5, 0.5, 1.3, { at: [1, 2.55, 0], color: '#59636f' }),
      box(1, 0.5, 0.9, { at: [0, 3.2, 0.12], color: '#59636f', taper: 0.8 }),
      box(0.7, 0.12, 0.06, { at: [0, 3.08, 0.62], color: '#1c1e23' }),
      ...[0, 1, 2, 3].map((link) =>
        ring(0.13, 0.05, {
          at: [1.45, 0.95 - link * 0.02, 0.6 + link * 0.22],
          color: '#c9ced6',
          turn: [link % 2 ? 0 : Math.PI / 2, 0, 0],
          ...RIGHT,
        }),
      ),
      ball(0.75, { at: [1.45, 0.85, 1.9], color: '#2f343d', ...RIGHT }),
    ]),
}

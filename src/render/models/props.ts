import type { SettingId } from '../../content/settings.ts'
import { assemble, ball, box, ring, tube } from '../shapes.ts'

const tree = (leaf: string, snow = false) =>
  assemble([
    tube(0.18, 0.28, 1.4, { at: [0, 0.7, 0], color: '#7a4e2c' }, 6),
    ball(1.25, { at: [0, 2.3, 0], color: leaf }),
    ball(0.85, { at: [0.6, 3.2, 0.2], color: leaf }),
    ...(snow ? [ball(0.8, { at: [0.5, 3.6, 0.1], color: '#ffffff' })] : []),
  ])

const pine = () =>
  assemble([
    tube(0.18, 0.25, 1, { at: [0, 0.5, 0], color: '#6b4527' }, 6),
    ...[0, 1, 2].flatMap((tier) => [
      tube(0.1, 1.5 - tier * 0.35, 1.5, { at: [0, 1.6 + tier * 1.05, 0], color: '#2f6e58' }, 7),
      tube(0.08, 0.85 - tier * 0.2, 0.8, { at: [0, 2 + tier * 1.05, 0], color: '#ffffff' }, 7),
    ]),
  ])

const house = (wall: string, roof: string) =>
  assemble([
    box(5, 3, 5, { at: [0, 1.5, 0], color: wall }),
    box(5.8, 2, 5.8, { at: [0, 4, 0], color: roof, taper: 0.2 }),
    box(0.7, 1.4, 0.7, { at: [1.3, 4.6, -1], color: '#8d4b3a' }),
    ...[-1.4, 1.4].flatMap((place) => [
      box(1, 1, 0.1, { at: [place, 1.7, 2.52], color: '#2f4256' }),
      box(0.1, 1, 1, { at: [-2.52, 1.7, place], color: '#2f4256' }),
      box(0.1, 1, 1, { at: [2.52, 1.7, place], color: '#2f4256' }),
    ]),
    box(0.9, 1.8, 0.1, { at: [0, 0.9, 2.52], color: '#a3402f' }),
  ])

const lamp = () =>
  assemble([
    tube(0.07, 0.11, 5.2, { at: [0, 2.6, 0], color: '#69717d' }, 6),
    box(1.5, 0.1, 0.12, { at: [0.7, 5.2, 0], color: '#69717d' }),
    box(0.6, 0.12, 0.3, { at: [1.3, 5.12, 0], color: '#fff2b5' }),
  ])

const wreck = (paint: string, snow = false) =>
  assemble([
    box(1.7, 0.6, 3.6, { at: [0, 0.55, 0], color: paint }),
    box(1.5, 0.6, 1.8, { at: [0, 1.1, -0.2], color: snow ? '#ffffff' : '#2b3644', taper: 0.82 }),
    ...[-1, 1].flatMap((x) =>
      [-1.1, 1.1].map((z) => tube(0.34, 0.34, 0.25, { at: [x * 0.8, 0.34, z], color: '#1d1f24', turn: [0, 0, Math.PI / 2] }, 8)),
    ),
  ])

const silo = () =>
  assemble([
    tube(1.9, 1.9, 6, { at: [0, 3, 0], color: '#cdd3d6' }, 12),
    tube(0.3, 1.95, 1, { at: [0, 6.5, 0], color: '#a9b2b8' }, 12),
    ...[1.6, 3.2, 4.8].map((y) => tube(1.96, 1.96, 0.18, { at: [0, y, 0], color: '#e2572b' }, 12)),
    box(0.4, 6, 0.15, { at: [0, 3, 1.95], color: '#59636b' }),
  ])

const containers = () =>
  assemble([
    box(2.4, 2.4, 5.6, { at: [0, 1.2, 0], color: '#2f7fae' }),
    box(2.4, 2.4, 5.6, { at: [0.3, 3.6, 0.4], color: '#d24a34' }),
    ...[-2, -1, 0, 1, 2].flatMap((z) => [-1.22, 1.22].map((x) => box(0.08, 2, 0.35, { at: [x, 1.2, z], color: '#256889' }))),
    ...[-2, -1, 0, 1, 2].flatMap((z) => [-0.92, 1.52].map((x) => box(0.08, 2, 0.35, { at: [x, 3.6, z + 0.4], color: '#aa3827' }))),
  ])

const chimney = () =>
  assemble([
    box(4.5, 3.6, 5, { at: [0, 1.8, 0], color: '#93624b' }),
    box(4.7, 0.3, 5.2, { at: [0, 3.7, 0], color: '#5f4438' }),
    tube(0.6, 0.85, 9, { at: [-1, 7, 0], color: '#b0725a' }, 9),
    tube(0.64, 0.64, 0.8, { at: [-1, 10.6, 0], color: '#f2ede2' }, 9),
    ...[-1.4, 0, 1.4].map((z) => box(0.1, 1.2, 0.9, { at: [2.3, 1.9, z], color: '#ffcf5c' })),
    ...[-1.4, 0, 1.4].map((z) => box(0.1, 1.2, 0.9, { at: [-2.3, 1.9, z], color: '#ffcf5c' })),
  ])

const pylon = () =>
  assemble([
    ...[-6, 6].map((x) => box(1, 26, 1.3, { at: [x, 4, 0], color: '#d8452e', taper: 0.8 })),
    box(12.4, 0.9, 1, { at: [0, 15.6, 0], color: '#d8452e' }),
    box(12.4, 0.7, 0.9, { at: [0, 10, 0], color: '#d8452e' }),
  ])

const HANG = 24
const cable = () =>
  assemble(
    [-5.9, 5.9].flatMap((x) => [
      ...Array.from({ length: 12 }, (_, index) => {
        const z = (index + 0.5) * (HANG / 12) - HANG / 2
        const height = 3 + 13 * (z / (HANG / 2)) ** 2
        return box(0.07, height, 0.07, { at: [x, height / 2, z], color: '#f0d9c8' })
      }),
      ...Array.from({ length: 12 }, (_, index) => {
        const from = index * (HANG / 12) - HANG / 2
        const to = from + HANG / 12
        const low = 3 + 13 * (from / (HANG / 2)) ** 2
        const high = 3 + 13 * (to / (HANG / 2)) ** 2
        const length = Math.hypot(to - from, high - low)
        return box(0.26, 0.26, length, {
          at: [x, (low + high) / 2, (from + to) / 2],
          color: '#d8452e',
          turn: [-Math.atan2(high - low, to - from), 0, 0],
        })
      }),
    ]),
  )

// Wide enough for the camera, which flies above the squad.
const VAULT = 12.5

const arch = () =>
  assemble([
    ring(VAULT - 0.5, 0.5, { at: [0, 0, 0], color: '#7a8296' }, Math.PI),
    ...[-1, 1].flatMap((x) => [
      box(1.4, 1.6, 1.4, { at: [x * (VAULT - 0.9), 0.8, 0], color: '#7a8296' }),
      box(0.3, 0.45, 3.4, { at: [x * (VAULT - 2.2), 5.6, 0], color: '#ffe2a0' }),
      box(0.3, 1.1, 1.1, { at: [x * (VAULT - 1.7), 2.6, 0], color: x < 0 ? '#e0402f' : '#37b26c' }),
      box(1.2, 0.9, 1.2, { at: [x * 7.4, 0.45, 5], color: '#e2572b', taper: 0.7 }),
    ]),
  ])

const vault = () =>
  assemble(
    Array.from({ length: 11 }, (_, index) => {
      const angle = (Math.PI * (index + 0.5)) / 11
      return box(3.7, 0.3, 8.05, {
        at: [Math.cos(angle) * VAULT, Math.sin(angle) * VAULT, 0],
        color: index % 2 ? '#525b70' : '#475064',
        turn: [0, 0, angle + Math.PI / 2],
      })
    }),
  )

const tower = (wall: string, height: number) =>
  assemble([
    box(5, height, 5, { at: [0, height / 2, 0], color: wall }),
    box(5.3, 0.5, 5.3, { at: [0, height + 0.2, 0], color: '#ffffff' }),
    ...Array.from({ length: Math.floor(height / 2) - 1 }, (_, floor) =>
      [-1.5, 0, 1.5].flatMap((place) => {
        const lit = (floor * 3 + place * 2) % 4 === 0 ? '#ffd873' : '#3d5268'
        return [-1, 1].map((side) => box(0.1, 1, 0.9, { at: [side * 2.52, 2 + floor * 2, place], color: lit }))
      }),
    ).flat(),
    ...[-1.5, 0, 1.5].flatMap((place) =>
      Array.from({ length: Math.floor(height / 2) - 1 }, (_, floor) =>
        box(0.9, 1, 0.1, { at: [place, 2 + floor * 2, 2.52], color: '#3d5268' }),
      ),
    ),
  ])

export interface PropKind {
  build: () => ReturnType<typeof assemble>
  // Metres between two of them, along the route.
  every: number
  // Distance to the middle of the road; 0 for what spans it.
  aside: number
  jitter: number
  offset?: number
}

export const PROPS: Record<SettingId, PropKind[]> = {
  suburb: [
    { build: () => house('#f3e2c0', '#c8553d'), every: 22, aside: 11.5, jitter: 1.5 },
    { build: () => house('#bcd7e6', '#4c6a8a'), every: 22, aside: 12, jitter: 1.5, offset: 11 },
    { build: () => tree('#5fa84e'), every: 13, aside: 7.8, jitter: 1, offset: 5 },
    { build: lamp, every: 26, aside: 5.6, jitter: 0, offset: 3 },
    { build: () => wreck('#e0b23a'), every: 47, aside: 6.6, jitter: 0.5, offset: 18 },
  ],
  industry: [
    { build: silo, every: 24, aside: 10.5, jitter: 1.5 },
    { build: chimney, every: 32, aside: 12.5, jitter: 1.5, offset: 14 },
    { build: containers, every: 21, aside: 7.8, jitter: 0.6, offset: 8 },
    { build: lamp, every: 28, aside: 5.6, jitter: 0, offset: 3 },
  ],
  bridge: [
    { build: pylon, every: 48, aside: 0, jitter: 0 },
    { build: cable, every: 24, aside: 0, jitter: 0, offset: 12 },
  ],
  tunnel: [
    { build: vault, every: 8, aside: 0, jitter: 0 },
    { build: arch, every: 16, aside: 0, jitter: 0 },
  ],
  snow: [
    { build: () => tower('#9d7f75', 11), every: 25, aside: 11.5, jitter: 1 },
    { build: () => tower('#7f95ab', 16), every: 25, aside: 12, jitter: 1.5, offset: 12 },
    { build: pine, every: 14, aside: 7.4, jitter: 0.6, offset: 6 },
    { build: () => wreck('#4f86b5', true), every: 38, aside: 6.4, jitter: 0.3, offset: 20 },
    { build: () => tree('#cfe0ea', true), every: 31, aside: 7.8, jitter: 0.6, offset: 16 },
  ],
}

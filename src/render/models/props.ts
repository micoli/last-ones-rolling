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

const cactus = () =>
  assemble([
    tube(0.32, 0.36, 3, { at: [0, 1.5, 0], color: '#4f7f5a' }, 7),
    ball(0.32, { at: [0, 3, 0], color: '#4f7f5a' }),
    box(0.8, 0.3, 0.3, { at: [0.6, 1.5, 0], color: '#4f7f5a' }),
    tube(0.2, 0.22, 1.1, { at: [0.95, 2, 0], color: '#4f7f5a' }, 6),
    box(0.7, 0.28, 0.28, { at: [-0.55, 1.1, 0], color: '#4f7f5a' }),
    tube(0.18, 0.2, 0.8, { at: [-0.85, 1.45, 0], color: '#4f7f5a' }, 6),
  ])

const mesa = () =>
  assemble([
    box(8, 4, 9, { at: [0, 2, 0], color: '#c9763a', taper: 0.82 }),
    box(6, 2.4, 7, { at: [0.2, 5.2, 0], color: '#b5622f', taper: 0.9 }),
    box(5.2, 0.4, 6.2, { at: [0.2, 6.5, 0], color: '#dd9a5a' }),
  ])

const derrick = () =>
  assemble([
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) => box(0.18, 7, 0.18, { at: [x * 0.7, 3.5, z * 0.7], color: '#5b4a3c', turn: [-z * 0.13, 0, x * 0.13] })),
    ),
    ...[1.4, 3.2, 5].map((y) => box(2 - y * 0.24, 0.12, 2 - y * 0.24, { at: [0, y, 0], color: '#8a6a4c' })),
    box(0.9, 0.5, 0.9, { at: [0, 7, 0], color: '#c2321f' }),
  ])

const rock = (color: string) => assemble([ball(1, { at: [0, 0.5, 0], color }, 0), ball(0.6, { at: [0.9, 0.3, 0.5], color }, 0)])

const gantry = () =>
  assemble([
    ...[-1.8, 1.8].map((x) => box(0.5, 9, 0.6, { at: [x, 4.5, 0], color: '#e2a12b' })),
    box(4.4, 0.7, 0.8, { at: [0, 9, 0], color: '#e2a12b' }),
    box(0.6, 0.6, 9, { at: [0, 9.6, 0], color: '#e2a12b' }),
    box(1.2, 1, 1.2, { at: [0, 8.4, 2.4], color: '#2f3a4a' }),
    tube(0.04, 0.04, 3, { at: [0, 7.8, -3], color: '#23272e' }, 4),
    box(1.8, 0.9, 2.6, { at: [0, 5.9, -3], color: '#3f9d8f' }),
  ])

const bollard = () =>
  assemble([
    tube(0.22, 0.3, 0.8, { at: [0, 0.4, 0], color: '#23272e' }, 8),
    tube(0.34, 0.34, 0.14, { at: [0, 0.82, 0], color: '#ffc61a' }, 8),
  ])

const palm = () =>
  assemble([
    tube(0.16, 0.28, 4.6, { at: [0, 2.3, 0], color: '#7a5636', turn: [0, 0, 0.08] }, 6),
    ...Array.from({ length: 6 }, (_, leaf) => {
      const angle = (leaf * Math.PI) / 3
      return box(2, 0.08, 0.55, {
        at: [Math.cos(angle) * 0.9 - 0.2, 4.55, -Math.sin(angle) * 0.9],
        color: leaf % 2 ? '#2f7a48' : '#3f9156',
        turn: [0, angle, 0],
      })
    }),
  ])

const canopy = () =>
  assemble([
    tube(0.35, 0.6, 5.5, { at: [0, 2.75, 0], color: '#5a4029' }, 7),
    ball(2.4, { at: [0, 6.3, 0], color: '#2c6b41' }),
    ball(1.7, { at: [1.6, 5.4, 0.8], color: '#377d4c' }),
    ball(1.5, { at: [-1.5, 5.6, -0.6], color: '#245a37' }),
    box(0.09, 3.2, 0.09, { at: [1.4, 3.2, 0.9], color: '#4f8f54' }),
  ])

const temple = () =>
  assemble([
    ...[0, 1, 2, 3].map((tier) =>
      box(6 - tier * 1.3, 1.2, 6 - tier * 1.3, { at: [0, 0.6 + tier * 1.2, 0], color: tier % 2 ? '#8d917c' : '#7c806b' }),
    ),
    box(1.2, 1.5, 1.2, { at: [0, 5.4, 0], color: '#6a6e5b' }),
  ])

const hangar = () =>
  assemble([
    box(6, 2.4, 9, { at: [0, 1.2, 0], color: '#7d8265' }),
    tube(3, 3, 9, { at: [0, 2.4, 0], color: '#6a7054', turn: [Math.PI / 2, 0, 0] }, 14),
    box(0.1, 2.6, 5, { at: [-3.05, 1.3, 0], color: '#3b4032' }),
    box(0.1, 2.6, 5, { at: [3.05, 1.3, 0], color: '#3b4032' }),
  ])

const watchtower = () =>
  assemble([
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.2, 5, 0.2, { at: [x * 0.9, 2.5, z * 0.9], color: '#5a4a34' }))),
    box(2.6, 0.2, 2.6, { at: [0, 5, 0], color: '#6f5c40' }),
    box(2.4, 0.9, 2.4, { at: [0, 5.5, 0], color: '#7d8265' }),
    box(3, 0.7, 3, { at: [0, 7.1, 0], color: '#4a4f3a', taper: 0.3 }),
    ...[-1, 1].map((x) => box(0.14, 1, 0.14, { at: [x, 6.4, 1], color: '#5a4a34' })),
  ])

const sandbags = () =>
  assemble(
    [0, 1, 2].flatMap((tier) =>
      Array.from({ length: 4 - tier }, (_, bag) =>
        box(0.5, 0.3, 0.9, {
          at: [0, 0.15 + tier * 0.3, (bag - (3 - tier) / 2) * 0.92],
          color: (bag + tier) % 2 ? '#c4b184' : '#b39f72',
          taper: 0.88,
        }),
      ),
    ),
  )

const ruin = (wall: string, height: number) =>
  assemble([
    box(5, height, 5, { at: [0, height / 2, 0], color: wall }),
    box(2.4, 2.6, 2.6, { at: [-1.2, height + 1.2, -1.1], color: wall, taper: 0.5 }),
    box(1.4, 1.6, 1.8, { at: [1.6, height + 0.6, 1.4], color: wall, taper: 0.4 }),
    ...Array.from({ length: Math.floor(height / 2) }, (_, floor) =>
      [-1.4, 0, 1.4].flatMap((place) =>
        [-1, 1].map((side) =>
          box(0.1, 1.1, 0.8, { at: [side * 2.52, 1.4 + floor * 2, place], color: (floor + place) % 2 ? '#2a2226' : '#3c3034' }),
        ),
      ),
    ).flat(),
    ball(0.8, { at: [2.9, 0.3, 1.6], color: '#8d7d78' }, 0),
    ball(0.6, { at: [-2.9, 0.2, -1], color: '#7a6c68' }, 0),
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
  desert: [
    { build: mesa, every: 44, aside: 17, jitter: 3 },
    { build: cactus, every: 15, aside: 7.4, jitter: 1.6, offset: 4 },
    { build: () => rock('#b87a48'), every: 19, aside: 7, jitter: 1.2, offset: 11 },
    { build: derrick, every: 52, aside: 10.5, jitter: 1, offset: 26 },
  ],
  harbour: [
    { build: containers, every: 15, aside: 8, jitter: 0.8 },
    { build: gantry, every: 46, aside: 12.5, jitter: 1, offset: 12 },
    { build: bollard, every: 9, aside: 5.8, jitter: 0, offset: 4 },
  ],
  jungle: [
    { build: canopy, every: 13, aside: 10, jitter: 1.6 },
    { build: palm, every: 11, aside: 7.3, jitter: 0.8, offset: 5 },
    { build: () => rock('#6d7362'), every: 23, aside: 6.7, jitter: 0.4, offset: 9 },
    { build: temple, every: 88, aside: 13.5, jitter: 1, offset: 40 },
  ],
  base: [
    { build: hangar, every: 27, aside: 12.5, jitter: 1 },
    { build: watchtower, every: 41, aside: 7.8, jitter: 0.4, offset: 15 },
    { build: sandbags, every: 12, aside: 5.9, jitter: 0.2, offset: 6 },
  ],
  ruins: [
    { build: () => ruin('#8f7a72', 7), every: 24, aside: 11.5, jitter: 1 },
    { build: () => ruin('#75686a', 12), every: 24, aside: 12, jitter: 1.4, offset: 12 },
    { build: () => wreck('#7a4a3a'), every: 21, aside: 6.6, jitter: 0.5, offset: 7 },
    { build: () => rock('#8d7d78'), every: 13, aside: 6.6, jitter: 0.8, offset: 3 },
  ],
}

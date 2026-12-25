import { TRUCK } from '../../content/rules.ts'
import { assemble, box, tube } from '../shapes.ts'

const PLATE = '#5d6a4a'
const DARK = '#23272e'

// Seen from behind, driving towards -z, with an open back for the squad.
export const truckGeometry = () => {
  const width = TRUCK.half * 2
  const length = TRUCK.depth * 2
  return assemble([
    box(width - 0.2, 0.3, length, { at: [0, 0.6, 0], color: DARK }),
    ...[-1, 1].map((side) => box(0.14, 0.62, 2.9, { at: [side * (TRUCK.half - 0.07), 1.02, 0.62], color: PLATE })),
    ...[-1, 1].map((side) => box(0.06, 0.16, 2.9, { at: [side * TRUCK.half, 1.1, 0.62], color: '#ffc61a' })),
    box(width, 0.62, 0.14, { at: [0, 0.95, TRUCK.depth - 0.05], color: PLATE }),
    box(width - 0.1, 1.1, 1.1, { at: [0, 1.25, -1.35], color: PLATE, taper: 0.88 }),
    box(width - 0.5, 0.35, 0.08, { at: [0, 1.5, -0.8], color: '#8fc3d6' }),
    box(width + 0.2, 0.75, 0.2, { at: [0, 0.6, -TRUCK.depth - 0.05], color: '#c9ced6', turn: [0.25, 0, 0] }),
    ...[-0.8, 0, 0.8].map((x) =>
      tube(0, 0.12, 0.45, { at: [x, 0.65, -TRUCK.depth - 0.3], color: '#e8ecf0', turn: [-Math.PI / 2, 0, 0] }, 5),
    ),
    ...[-1, 1].flatMap((x) =>
      [-1.35, 0.5, 1.4].map((z) =>
        tube(0.42, 0.42, 0.34, { at: [x * (TRUCK.half - 0.08), 0.42, z], color: '#15181d', turn: [0, 0, Math.PI / 2] }, 9),
      ),
    ),
  ])
}

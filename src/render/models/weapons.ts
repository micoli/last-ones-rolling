import type { WeaponId } from '../../content/types.ts'
import { ball, box, tube } from '../shapes.ts'

const STEEL = '#3c4552'
const DARK = '#1f242c'
const LEVEL: [number, number, number] = [Math.PI / 2, 0, 0]

// Every weapon points to -z, its grip at the origin.
export const WEAPON_PARTS: Record<WeaponId, () => ReturnType<typeof box>[]> = {
  pistol: () => [box(0.07, 0.09, 0.3, { at: [0, 0.05, -0.12], color: STEEL }), box(0.06, 0.14, 0.08, { at: [0, -0.05, 0], color: DARK })],
  smg: () => [
    box(0.09, 0.12, 0.42, { at: [0, 0.04, -0.14], color: '#2b6cb8' }),
    box(0.05, 0.05, 0.2, { at: [0, 0.05, -0.42], color: DARK }),
    box(0.06, 0.24, 0.08, { at: [0, -0.12, -0.16], color: DARK }),
  ],
  shotgun: () => [
    box(0.08, 0.1, 0.34, { at: [0, 0.02, 0.05], color: '#8a4b23' }),
    tube(0.035, 0.035, 0.62, { at: [-0.035, 0.06, -0.36], color: STEEL, turn: LEVEL }, 6),
    tube(0.035, 0.035, 0.62, { at: [0.035, 0.06, -0.36], color: STEEL, turn: LEVEL }, 6),
  ],
  minigun: () => [
    box(0.2, 0.2, 0.3, { at: [0, 0, 0.02], color: '#e0a800' }),
    tube(0.09, 0.09, 0.56, { at: [0, 0, -0.4], color: STEEL, turn: LEVEL }, 6),
    tube(0.11, 0.11, 0.05, { at: [0, 0, -0.62], color: DARK, turn: LEVEL }, 6),
  ],
  flamethrower: () => [
    tube(0.1, 0.1, 0.36, { at: [0, -0.02, 0.05], color: '#d63a1e', turn: LEVEL }, 7),
    tube(0.03, 0.05, 0.5, { at: [0, 0.03, -0.36], color: STEEL, turn: LEVEL }, 6),
    ball(0.06, { at: [0, 0.03, -0.62], color: '#ffb300' }, 0),
  ],
  rocket: () => [
    tube(0.1, 0.1, 0.85, { at: [0, 0.12, -0.12], color: '#4d6b3a', turn: LEVEL }, 7),
    tube(0.015, 0.1, 0.2, { at: [0, 0.12, -0.62], color: '#e8502a', turn: [-Math.PI / 2, 0, 0] }, 7),
    box(0.06, 0.16, 0.08, { at: [0, -0.04, -0.08], color: DARK }),
  ],
}

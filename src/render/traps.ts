import * as THREE from 'three'
import { MINE, SPIKES } from '../content/rules.ts'
import type { TrapId } from '../content/types.ts'
import type { World } from '../sim/world.ts'
import { assemble, ball, box, tube } from './shapes.ts'
import { upload } from './upload.ts'

const SIGHT = 80
const CAPACITY = 24

const spikes = () => {
  const { half, depth } = SPIKES
  const rows = [-0.5, 0, 0.5]
  const columns = [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9]
  return assemble([
    box(half * 2, 0.06, depth * 2, { at: [0, 0.03, 0], color: '#3a3f49' }),
    ...[-1, 1].map((side) => box(half * 2, 0.08, 0.14, { at: [0, 0.04, side * (depth - 0.07)], color: '#ffc61a' })),
    ...rows.flatMap((z) => columns.map((x) => tube(0, 0.11, 0.42, { at: [x, 0.26, z], color: '#e8ecf0' }, 5))),
  ])
}

const mine = () =>
  assemble([
    tube(MINE.trigger * 1.25, MINE.trigger * 1.4, 0.05, { at: [0, 0.03, 0], color: '#ffc61a' }, 14),
    tube(MINE.trigger * 0.8, MINE.trigger, 0.2, { at: [0, 0.12, 0], color: '#2b2f37' }, 12),
    ball(0.16, { at: [0, 0.26, 0], color: '#ff2d1a' }),
  ])

const matrix = new THREE.Matrix4()

export class Traps {
  readonly group = new THREE.Group()
  private readonly meshes: Record<TrapId, THREE.InstancedMesh>

  constructor() {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
    const instanced = (shape: THREE.BufferGeometry) => {
      const mesh = new THREE.InstancedMesh(shape, material, CAPACITY)
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      mesh.frustumCulled = false
      mesh.receiveShadow = true
      mesh.count = 0
      this.group.add(mesh)
      return mesh
    }
    this.meshes = { spikes: instanced(spikes()), mine: instanced(mine()) }
  }

  sync(world: World, time: number) {
    const counts: Record<TrapId, number> = { spikes: 0, mine: 0 }
    const beat = 1 + 0.12 * Math.max(0, Math.sin(time * 9))
    for (const { kind, x, z } of world.traps) {
      if (z > world.z + SIGHT || counts[kind] >= CAPACITY) continue
      const scale = kind === 'mine' ? beat : 1
      this.meshes[kind].setMatrixAt(counts[kind]++, matrix.makeScale(scale, scale, scale).setPosition(x, 0, -z))
    }
    for (const kind of ['spikes', 'mine'] as const) {
      const mesh = this.meshes[kind]
      mesh.count = counts[kind]
      mesh.visible = counts[kind] > 0
      upload(mesh.instanceMatrix, counts[kind])
    }
  }
}

import * as THREE from 'three'
import { ROADBLOCK, ROUTE_WIDTH } from '../content/rules.ts'
import type { World } from '../sim/world.ts'
import type { Labels } from './labels.ts'
import { assemble, box, tube } from './shapes.ts'
import { upload } from './upload.ts'

const SIGHT = 80
const CAPACITY = 4
const HALF = ROUTE_WIDTH / 2

const roadblock = () => {
  const { depth } = ROADBLOCK
  const blocks = Array.from({ length: 6 }, (_, index) => -HALF + (index + 0.5) * (ROUTE_WIDTH / 6))
  const stripes = Array.from({ length: 12 }, (_, index) => -HALF + (index + 0.5) * (ROUTE_WIDTH / 12))
  return assemble([
    ...blocks.map((x) => box(ROUTE_WIDTH / 6 - 0.06, 0.95, depth * 2, { at: [x, 0.47, 0], color: '#a9b0b8', taper: 0.72 })),
    ...stripes.map((x, index) => box(ROUTE_WIDTH / 12, 0.42, 0.16, { at: [x, 1.35, 0.2], color: index % 2 ? '#ffffff' : '#e8352b' })),
    ...[-HALF + 0.1, 0, HALF - 0.1].map((x) => box(0.18, 1.8, 0.18, { at: [x, 0.9, 0.06], color: '#4a5058' })),
    ...[-HALF + 0.1, HALF - 0.1].map((x) => tube(0.16, 0.18, 0.26, { at: [x, 1.92, 0.06], color: '#ff9d00' }, 7)),
    ...stripes.map((x) => tube(0, 0.06, 0.6, { at: [x, 1.05, 0.62], color: '#5b4a3c', turn: [Math.PI / 3, 0, 0] }, 4)),
  ])
}

const matrix = new THREE.Matrix4()

export class Roadblocks {
  readonly mesh: THREE.InstancedMesh
  private readonly labels: Labels

  constructor(labels: Labels) {
    this.labels = labels
    this.mesh = new THREE.InstancedMesh(roadblock(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), CAPACITY)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.castShadow = true
    this.mesh.count = 0
  }

  sync(world: World) {
    let count = 0
    for (const { z, hp, full } of world.roadblocks) {
      if (hp <= 0 || z > world.z + SIGHT || count >= CAPACITY) continue
      this.mesh.setMatrixAt(count++, matrix.makeScale(1, 0.75 + 0.25 * (hp / full), 1).setPosition(0, 0, -z))
      this.labels.write(String(Math.ceil(hp)), 0, 0.8, ROADBLOCK.depth + 0.15 - z, 2.8)
    }
    this.mesh.count = count
    this.mesh.visible = count > 0
    upload(this.mesh.instanceMatrix, count)
  }
}

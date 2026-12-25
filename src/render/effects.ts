import * as THREE from 'three'
import { upload } from './upload.ts'

const CHUNKS = 420
const RINGS = 14
const GRAVITY = 14

interface Chunk {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  size: number
  r: number
  g: number
  b: number
}

const matrix = new THREE.Matrix4()
const place = new THREE.Vector3()
const size = new THREE.Vector3()
const turn = new THREE.Quaternion()
const axis = new THREE.Vector3(1, 1, 0).normalize()
const tint = new THREE.Color()

const scatter = (reach: number) => (Math.random() - 0.5) * 2 * reach

// Chunks that fly and fall, and rings that spread. Only for show: nothing here reaches the simulation.
export class Effects {
  readonly group = new THREE.Group()
  private readonly chunks: Chunk[] = []
  private next = 0
  private readonly cubes: THREE.InstancedMesh
  private readonly rings: {
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
    life: number
    radius: number
    flat: boolean
  }[] = []

  constructor() {
    this.cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), CHUNKS)
    this.cubes.frustumCulled = false
    for (let index = 0; index < CHUNKS; index++) {
      this.chunks.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, size: 0, r: 1, g: 1, b: 1 })
    }
    this.cubes.setColorAt(0, tint.set('#ffffff'))
    this.cubes.count = 0
    this.group.add(this.cubes)
    const disc = new THREE.SphereGeometry(1, 14, 8)
    for (let index = 0; index < RINGS; index++) {
      const mesh = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }))
      mesh.visible = false
      this.rings.push({ mesh, life: 0, radius: 1, flat: false })
      this.group.add(mesh)
    }
  }

  burst(x: number, y: number, z: number, color: string, count: number, force = 3, chunk = 0.14) {
    for (let index = 0; index < count; index++) {
      const { r, g, b } = tint.set(color).offsetHSL(0, 0, scatter(0.06))
      Object.assign(this.chunks[this.next++ % CHUNKS]!, {
        x: x + scatter(0.2),
        y: y + scatter(0.3),
        z: -z + scatter(0.2),
        vx: scatter(force),
        vy: 2 + Math.random() * force,
        vz: scatter(force),
        life: 0.5 + Math.random() * 0.35,
        size: chunk * (0.6 + Math.random() * 0.8),
        r,
        g,
        b,
      })
    }
  }

  flash(x: number, z: number, radius: number, color: string, flat = false) {
    const ring = this.rings.reduce((oldest, candidate) => (candidate.life < oldest.life ? candidate : oldest))
    ring.life = 1
    ring.radius = radius
    ring.flat = flat
    ring.mesh.material.color.set(color)
    ring.mesh.position.set(x, flat ? 0.05 : 0.4, -z)
    ring.mesh.visible = true
  }

  sync(seconds: number) {
    let alive = 0
    for (const chunk of this.chunks) {
      if (chunk.size === 0) continue
      chunk.life -= seconds
      chunk.vy -= GRAVITY * seconds
      chunk.x += chunk.vx * seconds
      chunk.y = Math.max(0.05, chunk.y + chunk.vy * seconds)
      chunk.z += chunk.vz * seconds
      if (chunk.life <= 0) {
        chunk.size = 0
        continue
      }
      const scale = chunk.size * Math.min(1, chunk.life * 4)
      turn.setFromAxisAngle(axis, chunk.life * 14)
      matrix.compose(place.set(chunk.x, chunk.y, chunk.z), turn, size.setScalar(scale))
      this.cubes.setMatrixAt(alive, matrix)
      this.cubes.setColorAt(alive++, tint.setRGB(chunk.r, chunk.g, chunk.b))
    }
    this.cubes.count = alive
    this.cubes.visible = alive > 0
    upload(this.cubes.instanceMatrix, alive)
    upload(this.cubes.instanceColor!, alive)
    for (const ring of this.rings) {
      if (ring.life <= 0) continue
      ring.life -= seconds * 3.4
      ring.mesh.visible = ring.life > 0
      const spread = ring.radius * (1.05 - Math.max(0, ring.life) ** 2)
      ring.mesh.scale.set(spread, ring.flat ? 0.02 : spread, spread)
      ring.mesh.material.opacity = Math.max(0, ring.life) * 0.65
    }
  }
}

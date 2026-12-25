import * as THREE from 'three'
import { GUN } from '../content/rules.ts'
import type { World } from '../sim/world.ts'
import { upload } from './upload.ts'

const CAPACITY = 40
const LENGTH = GUN.reach + 6

const matrix = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const place = new THREE.Vector3()
const size = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

// Lines of fire of the gunners, drawn on the road. They widen until the burst leaves.
export class Aims {
  readonly mesh: THREE.InstancedMesh

  constructor() {
    const strip = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5)
    const material = new THREE.MeshBasicMaterial({ color: '#ff2d1a', transparent: true, opacity: 0.55, depthWrite: false })
    this.mesh = new THREE.InstancedMesh(strip, material, CAPACITY)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 1
    this.mesh.count = 0
  }

  sync(world: World) {
    let count = 0
    for (const { burst, hp, x, z } of world.zombies) {
      if (!burst || hp <= 0 || count >= CAPACITY) continue
      const ready = burst.rounds < GUN.rounds ? 1 : 1 - Math.max(0, burst.left) / GUN.aim
      turn.setFromAxisAngle(UP, Math.atan(burst.slope))
      matrix.compose(place.set(x, 0.035, -z + 0.5), turn, size.set(0.12 + 0.4 * ready, 1, LENGTH))
      this.mesh.setMatrixAt(count++, matrix)
    }
    this.mesh.count = count
    this.mesh.visible = count > 0
    upload(this.mesh.instanceMatrix, count)
  }
}

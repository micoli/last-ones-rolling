import * as THREE from 'three'
import { WARNING } from '../content/rules.ts'
import type { Blow, World } from '../sim/world.ts'

const POOL = 6
const LENGTH = 26

const flat = (geometry: THREE.BufferGeometry) => geometry.rotateX(-Math.PI / 2)

interface View {
  area: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  fill: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
}

// Where the next blows of the boss land. The bright part grows, and the blow falls when it fills the area.
export class Warnings {
  readonly group = new THREE.Group()
  private readonly strip = flat(new THREE.PlaneGeometry(1, 1))
  private readonly disc = flat(new THREE.CircleGeometry(1, 28))
  private readonly views: View[] = []

  constructor() {
    for (let index = 0; index < POOL; index++) {
      const make = (opacity: number) => {
        const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>(
          this.strip,
          new THREE.MeshBasicMaterial({ color: '#ff2d1a', transparent: true, opacity, depthWrite: false }),
        )
        mesh.renderOrder = 1
        this.group.add(mesh)
        return mesh
      }
      this.views.push({ area: make(0.32), fill: make(0.5) })
    }
  }

  sync(world: World, squadZ: number) {
    for (let index = 0; index < POOL; index++) this.show(this.views[index]!, world.blows[index], squadZ)
  }

  private show({ area, fill }: View, blow: Blow | undefined, squadZ: number) {
    area.visible = fill.visible = blow !== undefined
    if (!blow) return
    const share = Math.min(1, Math.max(0, 1 - blow.left / WARNING))
    const depth = blow.radius || LENGTH
    const z = blow.radius ? blow.z : squadZ + 5
    area.geometry = fill.geometry = blow.radius ? this.disc : this.strip
    const width = blow.radius || blow.half * 2
    area.position.set(blow.x, 0.03, -z)
    area.scale.set(width, 1, depth)
    fill.position.set(blow.x, 0.04, -z)
    fill.scale.set(width * share, 1, blow.radius ? depth * share : depth)
  }
}

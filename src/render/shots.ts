import * as THREE from 'three'
import { WEAPONS } from '../content/rules.ts'
import type { WeaponId } from '../content/types.ts'
import type { World } from '../sim/world.ts'

const BULLETS = 900
const FLAMES = 400
const SPITS = 80

const LOOKS: Record<WeaponId, { color: string; size: [number, number, number] }> = {
  pistol: { color: '#ffe36b', size: [0.1, 0.1, 0.6] },
  smg: { color: '#8fe3ff', size: [0.09, 0.09, 0.7] },
  shotgun: { color: '#ffb347', size: [0.12, 0.12, 0.35] },
  minigun: { color: '#ffef9e', size: [0.1, 0.1, 1] },
  flamethrower: { color: '#ffa726', size: [0.2, 0.2, 0.2] },
  rocket: { color: '#ff5a36', size: [0.2, 0.2, 0.7] },
}

const matrix = new THREE.Matrix4()
const tint = new THREE.Color()

export class Shots {
  readonly group = new THREE.Group()
  private readonly bullets = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), BULLETS)
  private readonly spits = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.28, 1),
    new THREE.MeshBasicMaterial({ color: '#a8ff2e' }),
    SPITS,
  )

  private readonly flames = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false }),
    FLAMES,
  )

  constructor() {
    for (const mesh of [this.bullets, this.flames, this.spits]) {
      mesh.frustumCulled = false
      this.group.add(mesh)
    }
    this.bullets.setColorAt(0, tint.set('#ffffff'))
    this.flames.setColorAt(0, tint)
  }

  sync(world: World) {
    let straight = 0
    let burning = 0
    for (const bullet of world.bullets) {
      const { color, size } = LOOKS[bullet.weapon]
      const flown = 1 - bullet.left / WEAPONS[bullet.weapon].range
      if (bullet.weapon === 'flamethrower') {
        if (burning >= FLAMES) continue
        // Flames grow, rise and redden as they fly, each in its own way.
        const puff = size[0] * (0.7 + flown * 2.2) * (0.7 + ((bullet.id * 7) % 10) / 14)
        matrix.makeScale(puff, puff, puff).setPosition(bullet.x, 0.7 + flown * 0.5, -bullet.z)
        this.flames.setMatrixAt(burning, matrix)
        this.flames.setColorAt(burning++, tint.set(color).offsetHSL(-0.08 * flown, 0, -0.08 * flown))
        continue
      }
      if (straight >= BULLETS) continue
      matrix.makeScale(...size).setPosition(bullet.x, 0.75, -bullet.z)
      this.bullets.setMatrixAt(straight, matrix)
      this.bullets.setColorAt(straight++, tint.set(color))
    }
    this.bullets.count = straight
    this.flames.count = burning
    for (const mesh of [this.bullets, this.flames]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
    const drops = Math.min(SPITS, world.spits.length)
    for (let index = 0; index < drops; index++) {
      const spit = world.spits[index]!
      this.spits.setMatrixAt(index, matrix.makeTranslation(spit.x, 0.8, -spit.z))
    }
    this.spits.count = drops
    this.spits.instanceMatrix.needsUpdate = true
  }
}

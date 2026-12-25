import * as THREE from 'three'
import { WEAPONS } from '../content/rules.ts'
import type { WeaponId } from '../content/types.ts'
import type { World } from '../sim/world.ts'
import type { Past } from './past.ts'
import { upload } from './upload.ts'

const BULLETS = 900
const FLAMES = 400
const SPITS = 80
const ROUNDS = 120

const look = (color: string, ...size: [number, number, number]) => ({ color: new THREE.Color(color), size })

const LOOKS: Record<WeaponId, ReturnType<typeof look>> = {
  pistol: look('#ffe36b', 0.1, 0.1, 0.6),
  smg: look('#8fe3ff', 0.09, 0.09, 0.7),
  shotgun: look('#ffb347', 0.12, 0.12, 0.35),
  minigun: look('#ffef9e', 0.1, 0.1, 1),
  flamethrower: look('#ffa726', 0.2, 0.2, 0.2),
  rocket: look('#ff5a36', 0.2, 0.2, 0.7),
}

// Flames redden as they fly.
const SHADES = 16
const EMBER = new THREE.Color('#e8401a')
const FIRE = Array.from({ length: SHADES + 1 }, (_, shade) => LOOKS.flamethrower.color.clone().lerp(EMBER, shade / SHADES))

const matrix = new THREE.Matrix4()

const instanced = (shape: THREE.BufferGeometry, material: THREE.Material, capacity: number) => {
  const mesh = new THREE.InstancedMesh(shape, material, capacity)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.count = 0
  return mesh
}

export class Shots {
  readonly group = new THREE.Group()
  private readonly bullets = instanced(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), BULLETS)
  private readonly spits = instanced(new THREE.IcosahedronGeometry(0.28, 1), new THREE.MeshBasicMaterial({ color: '#a8ff2e' }), SPITS)
  private readonly rounds = instanced(new THREE.BoxGeometry(0.14, 0.14, 0.8), new THREE.MeshBasicMaterial({ color: '#ff5a36' }), ROUNDS)
  private readonly flames = instanced(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false }),
    FLAMES,
  )

  constructor() {
    this.group.add(this.bullets, this.flames, this.spits, this.rounds)
    this.bullets.setColorAt(0, FIRE[0]!)
    this.flames.setColorAt(0, FIRE[0]!)
  }

  sync(world: World, past: Past) {
    let straight = 0
    let burning = 0
    const lag = past.bulletLag()
    for (const bullet of world.bullets) {
      const { color, size } = LOOKS[bullet.weapon]
      const x = bullet.x - bullet.slope * lag
      const z = lag - bullet.z
      if (bullet.weapon === 'flamethrower') {
        if (burning >= FLAMES) continue
        const flown = Math.min(1, Math.max(0, 1 - (bullet.left + lag) / WEAPONS.flamethrower.range))
        // Flames grow and rise too, each in its own way.
        const puff = size[0] * (0.7 + flown * 2.2) * (0.7 + ((bullet.id * 7) % 10) / 14)
        this.flames.setMatrixAt(burning, matrix.makeScale(puff, puff, puff).setPosition(x, 0.7 + flown * 0.5, z))
        this.flames.setColorAt(burning++, FIRE[Math.round(flown * SHADES)]!)
        continue
      }
      if (straight >= BULLETS) continue
      this.bullets.setMatrixAt(straight, matrix.makeScale(size[0], size[1], size[2]).setPosition(x, 0.75, z))
      this.bullets.setColorAt(straight++, color)
    }
    let drops = 0
    let rounds = 0
    for (const spit of world.spits) {
      matrix.makeTranslation(past.x(spit.id, spit.x), 0.8, -past.z(spit.id, spit.z))
      if (spit.kind === 'round') {
        if (rounds < ROUNDS) this.rounds.setMatrixAt(rounds++, matrix)
      } else if (drops < SPITS) this.spits.setMatrixAt(drops++, matrix)
    }
    this.show(this.bullets, straight)
    this.show(this.flames, burning)
    this.show(this.spits, drops)
    this.show(this.rounds, rounds)
  }

  private show(mesh: THREE.InstancedMesh, count: number) {
    mesh.count = count
    mesh.visible = count > 0
    upload(mesh.instanceMatrix, count)
    if (mesh.instanceColor) upload(mesh.instanceColor, count)
  }
}

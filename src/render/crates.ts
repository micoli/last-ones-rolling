import * as THREE from 'three'
import { CRATE_SIZE } from '../content/rules.ts'
import type { Load } from '../content/types.ts'
import type { World } from '../sim/world.ts'
import type { Labels } from './labels.ts'
import { truckGeometry } from './models/vehicles.ts'
import { WEAPON_PARTS } from './models/weapons.ts'
import { assemble, box, ring } from './shapes.ts'

const SIGHT = 75
const MATERIAL = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true })
const WOOD = '#b9793c'
const PLANK = '#8a5426'
const HALF = CRATE_SIZE / 2

const crateGeometry = () =>
  assemble([
    box(CRATE_SIZE - 0.12, CRATE_SIZE * 0.72, CRATE_SIZE - 0.12, { at: [0, CRATE_SIZE * 0.36, 0], color: WOOD }),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) => box(0.2, CRATE_SIZE * 0.76, 0.2, { at: [x * (HALF - 0.1), CRATE_SIZE * 0.38, z * (HALF - 0.1)], color: PLANK })),
    ),
    ...[0.1, CRATE_SIZE * 0.72].flatMap((y) => [
      box(CRATE_SIZE, 0.18, 0.12, { at: [0, y, HALF - 0.05], color: PLANK }),
      box(CRATE_SIZE, 0.18, 0.12, { at: [0, y, -HALF + 0.05], color: PLANK }),
      box(0.12, 0.18, CRATE_SIZE, { at: [HALF - 0.05, y, 0], color: PLANK }),
      box(0.12, 0.18, CRATE_SIZE, { at: [-HALF + 0.05, y, 0], color: PLANK }),
    ]),
  ])

interface View {
  group: THREE.Group
  load: THREE.Mesh
  crate: THREE.Mesh | null
}

// Crates with what they hold turning on top, and what they left on the road.
export class Crates {
  readonly group = new THREE.Group()
  private readonly box = crateGeometry()
  private readonly halo = assemble([ring(0.75, 0.05, { at: [0, 0, 0], color: '#ffe45c', turn: [Math.PI / 2, 0, 0] })])
  private readonly loads = new Map<Load, THREE.BufferGeometry>()
  private readonly views = new Map<number, View>()
  private readonly labels: Labels

  constructor(labels: Labels) {
    this.labels = labels
    // Never shown: it gets the shaders ready before the first crate comes into sight.
    const sample = this.build('pistol', true)
    sample.group.visible = false
  }

  sync(world: World, time: number) {
    const seen = new Set<number>()
    for (const crate of world.crates) {
      if (crate.hp <= 0 || crate.z > world.z + SIGHT) continue
      seen.add(crate.id)
      const view = this.viewOf(crate.id, crate.holds, true)
      view.group.position.set(crate.x, 0, -crate.z)
      this.labels.write(String(Math.ceil(crate.hp)), crate.x, 0.72, HALF + 0.06 - crate.z, 1.9)
      view.crate!.scale.setScalar(0.92 + 0.08 * (crate.hp / crate.full))
      this.spin(view, time, 2.05)
    }
    for (const pickup of world.pickups) {
      seen.add(pickup.id)
      const view = this.viewOf(pickup.id, pickup.holds, false)
      view.group.position.set(pickup.x, 0, -pickup.z)
      this.spin(view, time, 0.9)
    }
    for (const [id, view] of this.views) if (!seen.has(id)) this.remove(id, view)
  }

  clear() {
    for (const [id, view] of this.views) this.remove(id, view)
  }

  private spin(view: View, time: number, height: number) {
    view.load.position.y = height + Math.sin(time * 3) * 0.08
    view.load.rotation.y = time * 1.8
  }

  private viewOf(id: number, holds: Load, closed: boolean) {
    const known = this.views.get(id)
    if (known) return known
    const view = this.build(holds, closed)
    this.views.set(id, view)
    return view
  }

  private build(holds: Load, closed: boolean) {
    const group = new THREE.Group()
    const mesh = new THREE.Mesh(this.loadGeometry(holds), MATERIAL)
    mesh.scale.setScalar(2)
    const halo = new THREE.Mesh(this.halo, GLOW)
    halo.position.y = closed ? 1.5 : 0.15
    group.add(mesh, halo)
    const view: View = { group, load: mesh, crate: null }
    if (closed) {
      view.crate = new THREE.Mesh(this.box, MATERIAL)
      view.crate.castShadow = true
      group.add(view.crate)
    }
    this.group.add(group)
    return view
  }

  private loadGeometry(holds: Load) {
    const known = this.loads.get(holds)
    if (known) return known
    const geometry = holds === 'truck' ? truckGeometry().scale(0.2, 0.2, 0.2) : assemble(WEAPON_PARTS[holds]())
    this.loads.set(holds, geometry)
    return geometry
  }

  private remove(id: number, view: View) {
    this.group.remove(view.group)
    this.views.delete(id)
  }
}

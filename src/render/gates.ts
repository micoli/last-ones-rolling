import * as THREE from 'three'
import { laneCentre, laneWidth } from '../sim/route.ts'
import type { Gate, World } from '../sim/world.ts'
import { Label } from './labels.ts'

const SIGHT = 75
const HEIGHT = 2.1
const GOOD = new THREE.Color('#1c86ee')
const BEST = new THREE.Color('#ffb300')
const BAD = new THREE.Color('#e8352b')

const colorOf = ({ op, value }: Gate) => {
  if (op === 'mul') return BEST
  return op === 'div' || value < 0 ? BAD : GOOD
}

const textOf = ({ op, value }: Gate) => {
  if (op === 'mul') return `×${value}`
  if (op === 'div') return `÷${value}`
  return value < 0 ? `−${-value}` : `+${value}`
}

class GateView {
  readonly group = new THREE.Group()
  private readonly label = new Label(2.5)
  private readonly panel: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>
  private readonly frame: THREE.MeshLambertMaterial
  private pulse = 0

  constructor(width: number) {
    const inner = width - 0.3
    this.panel = new THREE.Mesh(
      new THREE.BoxGeometry(inner, HEIGHT - 0.35, 0.06),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false }),
    )
    this.panel.position.y = HEIGHT / 2 + 0.1
    this.frame = new THREE.MeshLambertMaterial({ emissiveIntensity: 0.35 })
    const post = new THREE.BoxGeometry(0.14, HEIGHT + 0.15, 0.14)
    for (const side of [-1, 1]) {
      const mesh = new THREE.Mesh(post, this.frame)
      mesh.position.set((side * inner) / 2, HEIGHT / 2, 0)
      mesh.castShadow = true
      this.group.add(mesh)
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(inner + 0.14, 0.16, 0.16), this.frame)
    beam.position.y = HEIGHT + 0.08
    this.label.mesh.position.set(0, HEIGHT / 2 + 0.1, 0.08)
    this.group.add(this.panel, beam, this.label.mesh)
  }

  show(gate: Gate, x: number, seconds: number) {
    const color = colorOf(gate)
    this.panel.material.color.copy(color)
    this.frame.color.copy(color)
    this.frame.emissive.copy(color)
    this.label.write(textOf(gate))
    this.group.position.set(x, 0, -gate.at)
    this.pulse = Math.max(0, this.pulse - seconds * 5)
    this.label.mesh.scale.setScalar(1 + this.pulse * 0.25)
    this.panel.material.opacity = 0.55 + this.pulse * 0.25
  }

  beat() {
    this.pulse = 1
  }

  dispose() {
    this.label.dispose()
    this.group.traverse((child) => {
      if (child instanceof THREE.Mesh) child.geometry.dispose()
    })
    this.panel.material.dispose()
    this.frame.dispose()
  }
}

export class Gates {
  readonly group = new THREE.Group()
  private readonly views = new Map<number, GateView>()

  sync(world: World, seconds: number) {
    const seen = new Set<number>()
    for (const row of world.rows) {
      if (row.at > world.z + SIGHT) break
      for (const gate of row.gates) {
        seen.add(gate.id)
        this.viewOf(gate, world).show(gate, laneCentre(world.level, gate.lane), seconds)
      }
    }
    for (const [id, view] of this.views) if (!seen.has(id)) this.remove(id, view)
  }

  beat(id: number) {
    this.views.get(id)?.beat()
  }

  clear() {
    for (const [id, view] of this.views) this.remove(id, view)
  }

  private viewOf(gate: Gate, world: World) {
    const known = this.views.get(gate.id)
    if (known) return known
    const view = new GateView(laneWidth(world.level))
    this.views.set(gate.id, view)
    this.group.add(view.group)
    return view
  }

  private remove(id: number, view: GateView) {
    this.group.remove(view.group)
    view.dispose()
    this.views.delete(id)
  }
}

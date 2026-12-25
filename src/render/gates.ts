import * as THREE from 'three'
import type { Level } from '../content/types.ts'
import { laneCentre, laneWidth } from '../sim/route.ts'
import type { Gate, World } from '../sim/world.ts'
import type { Labels } from './labels.ts'
import { assemble, box } from './shapes.ts'
import { upload } from './upload.ts'

const SIGHT = 75
const HEIGHT = 2.1
const CAPACITY = 60
const GOOD = new THREE.Color('#1c86ee')
const BEST = new THREE.Color('#ffb300')
const BAD = new THREE.Color('#e8352b')
const WHITE = new THREE.Color('#ffffff')

const matrix = new THREE.Matrix4()
const tint = new THREE.Color()

const colorOf = ({ op, value }: Gate) => {
  if (op === 'mul') return BEST
  return op === 'div' || value < 0 ? BAD : GOOD
}

const textOf = ({ op, value }: Gate) => {
  if (op === 'mul') return `×${value}`
  if (op === 'div') return `÷${value}`
  return value < 0 ? `−${-value}` : `+${value}`
}

const frameGeometry = (inner: number) =>
  assemble([
    ...[-1, 1].map((side) => box(0.14, HEIGHT + 0.15, 0.14, { at: [(side * inner) / 2, HEIGHT / 2, 0], color: '#ffffff' })),
    box(inner + 0.14, 0.16, 0.16, { at: [0, HEIGHT + 0.08, 0], color: '#ffffff' }),
  ])

// Frames shine a little in their own colour, even in the shade.
const frameMaterial = () => {
  const material = new THREE.MeshLambertMaterial()
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.35;',
    )
  }
  return material
}

const instanced = (material: THREE.Material) => {
  const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), material, CAPACITY)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.setColorAt(0, WHITE)
  mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage)
  mesh.count = 0
  return mesh
}

export class Gates {
  readonly group = new THREE.Group()
  private readonly frames = instanced(frameMaterial())
  private readonly panels = instanced(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false }))
  private readonly pulses = new Map<number, number>()
  private readonly labels: Labels

  constructor(labels: Labels) {
    this.labels = labels
    this.frames.castShadow = true
    this.group.add(this.frames, this.panels)
  }

  open(level: Level) {
    const inner = laneWidth(level) - 0.3
    this.frames.geometry.dispose()
    this.panels.geometry.dispose()
    this.frames.geometry = frameGeometry(inner)
    this.panels.geometry = new THREE.BoxGeometry(inner, HEIGHT - 0.35, 0.06)
    this.pulses.clear()
  }

  sync(world: World, seconds: number) {
    let count = 0
    let last = 0
    while (last < world.rows.length && world.rows[last]!.at <= world.z + SIGHT) last++
    // The farthest first: panels are see-through.
    for (let index = last - 1; index >= 0; index--) {
      for (const gate of world.rows[index]!.gates) {
        if (count < CAPACITY) this.show(count++, gate, laneCentre(world.level, gate.lane), seconds)
      }
    }
    for (const mesh of [this.frames, this.panels]) {
      mesh.count = count
      mesh.visible = count > 0
      upload(mesh.instanceMatrix, count)
      upload(mesh.instanceColor!, count)
    }
  }

  beat(id: number) {
    this.pulses.set(id, 1)
  }

  private show(index: number, gate: Gate, x: number, seconds: number) {
    const pulse = this.pulses.get(gate.id) ?? 0
    if (pulse > 0) this.pulses.set(gate.id, Math.max(0, pulse - seconds * 5))
    const color = colorOf(gate)
    this.frames.setMatrixAt(index, matrix.makeTranslation(x, 0, -gate.at))
    this.frames.setColorAt(index, color)
    this.panels.setMatrixAt(index, matrix.makeTranslation(x, HEIGHT / 2 + 0.1, -gate.at))
    this.panels.setColorAt(index, tint.copy(color).lerp(WHITE, pulse * 0.3))
    this.labels.write(textOf(gate), x, HEIGHT / 2 + 0.1, 0.08 - gate.at, 2.5 * (1 + pulse * 0.25))
  }
}

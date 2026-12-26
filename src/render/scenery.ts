import * as THREE from 'three'
import type { DifficultyId } from '../content/difficulty.ts'
import { ROUTE_WIDTH } from '../content/rules.ts'
import { type SettingId, settingOf } from '../content/settings.ts'
import type { Level } from '../content/types.ts'
import { between, type Random } from '../sim/random.ts'
import { dividers, laneStart } from '../sim/route.ts'
import { moodAt } from './atmosphere.ts'
import { PROPS, type PropKind } from './models/props.ts'
import { PropRow } from './props.ts'
import { assemble, box } from './shapes.ts'

const BEHIND = 30
const BEYOND = 90
// The road is cut in pieces, so that those out of sight are not drawn.
const PIECE = 40
// Distance from the squad back to the camera, and half the length of the longest prop.
const CAMERA_BACK = 9.2
const LONGEST = 13

export interface Mood {
  sky: string
  ground: string
  road: string
  line: string
  rail: string
  sun: string
  sunlight: number
  ambient: number
  // Distances where the haze begins and hides everything.
  haze: [number, number]
}

export const MOODS: Record<SettingId, Mood> = {
  suburb: {
    sky: '#9fd8f7',
    ground: '#8fc46c',
    road: '#5b616d',
    line: '#ffffff',
    rail: '#dfe5ea',
    sun: '#fff1cf',
    sunlight: 2.6,
    ambient: 1.7,
    haze: [40, 92],
  },
  industry: {
    sky: '#f7c78d',
    ground: '#b5a283',
    road: '#565158',
    line: '#ffe08a',
    rail: '#e2572b',
    sun: '#ffd9a0',
    sunlight: 2.7,
    ambient: 1.5,
    haze: [38, 88],
  },
  bridge: {
    sky: '#b4e6f0',
    ground: '#3fa3c6',
    road: '#525a69',
    line: '#ffffff',
    rail: '#d8452e',
    sun: '#fff6df',
    sunlight: 2.8,
    ambient: 1.7,
    haze: [45, 100],
  },
  tunnel: {
    sky: '#2a3040',
    ground: '#363c4a',
    road: '#474c58',
    line: '#ffcf4a',
    rail: '#ffb52e',
    sun: '#ffe2b0',
    sunlight: 2,
    ambient: 1.6,
    haze: [26, 74],
  },
  snow: {
    sky: '#d9e7f3',
    ground: '#f3f7fb',
    road: '#6d7684',
    line: '#ffe08a',
    rail: '#ffffff',
    sun: '#fff4e2',
    sunlight: 2.3,
    ambient: 1.8,
    haze: [34, 84],
  },
  desert: {
    sky: '#f6d9a0',
    ground: '#e0b36c',
    road: '#6b6259',
    line: '#ffffff',
    rail: '#c9763a',
    sun: '#fff0c4',
    sunlight: 3,
    ambient: 1.6,
    haze: [42, 96],
  },
  harbour: {
    sky: '#a9ccd8',
    ground: '#7c8a90',
    road: '#50565f',
    line: '#ffe08a',
    rail: '#2f7fae',
    sun: '#fff6df',
    sunlight: 2.5,
    ambient: 1.7,
    haze: [38, 88],
  },
  jungle: {
    sky: '#a8d3b4',
    ground: '#3c6b45',
    road: '#5f5a50',
    line: '#f2ead0',
    rail: '#8a5a34',
    sun: '#fff3c8',
    sunlight: 2.4,
    ambient: 1.6,
    haze: [30, 80],
  },
  base: {
    sky: '#cfd3c0',
    ground: '#a39b7c',
    road: '#54575c',
    line: '#ffffff',
    rail: '#5c6148',
    sun: '#fff4dc',
    sunlight: 2.6,
    ambient: 1.7,
    haze: [38, 90],
  },
  ruins: {
    sky: '#c98f7d',
    ground: '#6e5f5c',
    road: '#4c484c',
    line: '#e8d9c8',
    rail: '#8a4a3a',
    sun: '#ffc49a',
    sunlight: 2.5,
    ambient: 1.5,
    haze: [32, 82],
  },
}

// One for each way of drawing: switching a material between the two makes Three.js look for its shader at each picture.
const STILL = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
const COPIED = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })

const slab = (width: number, length: number, color: string, y: number, middle: number) => {
  const mesh = new THREE.Mesh(assemble([box(width, 0.02, length, { at: [0, y - 0.01, -middle], color })]), STILL)
  mesh.receiveShadow = true
  return mesh
}

const wall = (x: number, from: number, to: number) => {
  const parts: THREE.BufferGeometry[] = []
  for (let z = from; z < to; z += 2) {
    const length = Math.min(2, to - z)
    const middle = -(z + length / 2)
    parts.push(box(0.42, 0.7, length - 0.06, { at: [x, 0.35, middle], color: '#d9dce0', taper: 0.62 }))
    parts.push(box(0.29, 0.12, length - 0.06, { at: [x, 0.72, middle], color: Math.round((z - from) / 2) % 2 ? '#23262c' : '#ffc61a' }))
  }
  return parts
}

const markings = (level: Level, mood: Mood, end: number) => {
  const parts: THREE.BufferGeometry[] = []
  const edge = ROUTE_WIDTH / 2 + 0.15
  for (const x of [-edge, edge]) {
    for (let from = -BEHIND; from < end; from += PIECE) {
      const length = Math.min(PIECE, end - from)
      parts.push(box(0.12, 0.02, length, { at: [x, 0.012, -from - length / 2], color: mood.line }))
      parts.push(box(0.16, 0.22, length, { at: [x * 1.09, 0.72, -from - length / 2], color: mood.rail }))
    }
    for (let z = -BEHIND; z < end; z += 5) parts.push(box(0.12, 0.7, 0.12, { at: [x * 1.09, 0.35, -z], color: '#8a929e' }))
  }
  for (let lane = 1; lane < level.lanes; lane++) {
    for (let z = -BEHIND; z < end; z += 4) parts.push(box(0.13, 0.02, 1.9, { at: [laneStart(level, lane), 0.014, -z], color: mood.line }))
  }
  for (const divider of dividers(level)) parts.push(...wall(laneStart(level, divider.lane + 1), divider.at, divider.to))
  return parts
}

const finishLine = (level: Level) => {
  const cell = ROUTE_WIDTH / 12
  const parts: THREE.BufferGeometry[] = []
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 12; column++) {
      const color = (row + column) % 2 ? '#1c1e23' : '#ffffff'
      parts.push(box(cell, 0.03, cell, { at: [-ROUTE_WIDTH / 2 + (column + 0.5) * cell, 0.02, -(level.length + row * cell)], color }))
    }
  }
  for (const x of [-4.9, 4.9]) parts.push(box(0.35, 5, 0.35, { at: [x, 2.5, -level.length - 1], color: '#8a929e' }))
  parts.push(box(10.2, 1.5, 0.25, { at: [0, 5, -level.length - 1], color: '#ffc61a' }))
  parts.push(box(9.8, 1.15, 0.28, { at: [0, 5, -level.length - 1], color: '#1c1e23' }))
  for (const x of [-3, -1.5, 0, 1.5, 3])
    parts.push(box(0.5, 0.5, 0.3, { at: [x, 5, -level.length - 1], color: '#ffc61a', turn: [0, 0, Math.PI / 4] }))
  return parts
}

const pieces = (parts: THREE.BufferGeometry[]) => {
  const byPiece = new Map<number, THREE.BufferGeometry[]>()
  for (const part of parts) {
    part.computeBoundingBox()
    const { min, max } = part.boundingBox!
    const piece = Math.floor((BEHIND - (min.z + max.z) / 2) / PIECE)
    byPiece.set(piece, [...(byPiece.get(piece) ?? []), part])
  }
  return [...byPiece.values()].map((group) => {
    const mesh = new THREE.Mesh(assemble(group), STILL)
    mesh.receiveShadow = true
    return mesh
  })
}

// Kept from one level to the next.
const models = new Map<PropKind, THREE.BufferGeometry>()
const modelOf = (kind: PropKind) => {
  const model = models.get(kind) ?? kind.build()
  models.set(kind, model)
  return model
}

const spread = (kind: PropKind, luck: Random, end: number) => {
  const { every, aside, jitter, offset = 0 } = kind
  const spots: THREE.Matrix4[] = []
  for (let z = offset - BEHIND; z < end; z += every) {
    for (const side of aside === 0 ? [1] : [-1, 1]) {
      const matrix = new THREE.Matrix4()
      const shift = aside === 0 ? 0 : between(luck, -1, 1) * jitter
      if (side < 0) matrix.makeRotationY(Math.PI)
      const x = aside === 0 ? 0 : -side * (aside + Math.abs(shift))
      matrix.setPosition(x, 0, -z - (side < 0 ? every * 0.4 : 0) - shift)
      spots.push(matrix)
    }
  }
  return new PropRow(modelOf(kind), COPIED, spots)
}

// Everything that stands still along a level.
export class Scenery {
  readonly group = new THREE.Group()
  readonly mood: Mood
  private readonly rows: PropRow[]

  constructor(level: Level, difficulty: DifficultyId) {
    const setting = settingOf(level.id)
    this.mood = moodAt(MOODS[setting], difficulty)
    const end = level.length + BEYOND
    const middle = (end - BEHIND) / 2
    const parts = markings(level, this.mood, end)
    if (!level.boss) parts.push(...finishLine(level))
    const luck = { seed: level.id * 31 }
    this.rows = PROPS[setting].map((kind) => spread(kind, luck, end))
    this.group.add(
      slab(ROUTE_WIDTH + 1.4, end + BEHIND, this.mood.road, 0, middle),
      slab(260, end + BEHIND + 100, this.mood.ground, setting === 'bridge' ? -9 : -0.06, middle),
      ...pieces(parts),
      ...this.rows.map(({ mesh }) => mesh),
    )
    for (const child of this.group.children) {
      child.updateMatrix()
      child.matrixAutoUpdate = false
    }
  }

  // Shows what lies between the camera and the end of the haze.
  sync(squadZ: number) {
    const camera = squadZ - CAMERA_BACK
    for (const row of this.rows) row.show(camera - LONGEST, camera + this.mood.haze[1] + LONGEST)
  }

  dispose() {
    for (const child of this.group.children) {
      if (child instanceof THREE.InstancedMesh) child.dispose()
      else if (child instanceof THREE.Mesh) child.geometry.dispose()
    }
  }
}

import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const LIMB = { none: 0, leftLeg: 1, rightLeg: 2, leftArm: 3, rightArm: 4, leftHand: 5, rightHand: 6 } as const
export type Limb = keyof typeof LIMB

interface Placing {
  at: [number, number, number]
  color: string
  // Scale of the top face, for boxes.
  taper?: number
  turn?: [number, number, number]
  limb?: Limb
  // Height and depth of the joint the limb swings around.
  joint?: [number, number]
}

const finish = (source: THREE.BufferGeometry, { at, color, turn, limb = 'none', joint }: Placing) => {
  const shape = source.index ? source.toNonIndexed() : source
  if (turn) shape.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2])
  shape.translate(...at)
  shape.deleteAttribute('uv')
  const count = shape.getAttribute('position').count
  const { r, g, b } = new THREE.Color(color)
  const colors = new Float32Array(count * 3)
  const limbs = new Float32Array(count * 3)
  for (let index = 0; index < count; index++) {
    colors.set([r, g, b], index * 3)
    limbs.set([LIMB[limb], joint?.[0] ?? 0, joint?.[1] ?? 0], index * 3)
  }
  shape.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  shape.setAttribute('limb', new THREE.BufferAttribute(limbs, 3))
  return shape
}

export const box = (width: number, height: number, depth: number, placing: Placing) => {
  const shape = new THREE.BoxGeometry(width, height, depth)
  const { taper = 1 } = placing
  const position = shape.getAttribute('position')
  for (let index = 0; index < position.count; index++) {
    if (position.getY(index) > 0) position.setXYZ(index, position.getX(index) * taper, position.getY(index), position.getZ(index) * taper)
  }
  return finish(shape, placing)
}

export const ball = (radius: number, placing: Placing, detail = 1) => finish(new THREE.IcosahedronGeometry(radius, detail), placing)

export const tube = (top: number, bottom: number, height: number, placing: Placing, sides = 8) =>
  finish(new THREE.CylinderGeometry(top, bottom, height, sides), placing)

export const ring = (radius: number, thickness: number, placing: Placing, arc = Math.PI * 2) =>
  finish(new THREE.TorusGeometry(radius, thickness, 5, 12, arc), placing)

// Ties a finished shape to a limb, whatever it was made for.
export const attach = (shape: THREE.BufferGeometry, limb: Limb, [height, depth]: [number, number]) => {
  const limbs = shape.getAttribute('limb')
  for (let index = 0; index < limbs.count; index++) limbs.setXYZ(index, LIMB[limb], height, depth)
  return shape
}

export const assemble = (parts: THREE.BufferGeometry[]) => {
  const whole = mergeGeometries(parts)
  whole.computeVertexNormals()
  for (const part of parts) part.dispose()
  return whole
}

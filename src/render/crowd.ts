import * as THREE from 'three'
import { upload } from './upload.ts'

export const clock = { value: 0 }

const HEAD = `
attribute vec3 limb;
attribute vec4 motion;
uniform float crowdTime;
varying float vFlash;
`

// Legs and arms swing around their joint; the whole body bobs. `motion` holds the phase, the pace, the flash of a hit
// and the cheer, which stills the legs and throws up the hands.
const SWING = `
vFlash = motion.z;
float beat = crowdTime * motion.y + motion.x;
float run = 1.0 - motion.w;
if (limb.x > 4.5) {
  float side = limb.x < 5.5 ? -1.0 : 1.0;
  float angle = motion.w * (1.75 + sin(beat) * 0.2);
  vec2 arm = transformed.yz - limb.yz;
  transformed.yz = limb.yz + vec2(arm.x * cos(angle) - arm.y * sin(angle), arm.x * sin(angle) + arm.y * cos(angle));
  transformed.x += side * motion.w * 0.14;
} else if (limb.x > 0.5) {
  float side = (limb.x < 1.5 || limb.x > 3.5) ? 1.0 : -1.0;
  float reach = limb.x < 2.5 ? 0.75 : 0.22;
  float angle = sin(beat) * reach * side * run;
  vec2 arm = transformed.yz - limb.yz;
  transformed.yz = limb.yz + vec2(arm.x * cos(angle) - arm.y * sin(angle), arm.x * sin(angle) + arm.y * cos(angle));
}
transformed.y += abs(sin(beat)) * 0.06 * run;
transformed.x += sin(beat) * 0.02 * run;
`

const animate = <Material extends THREE.Material>(material: Material, flashes: boolean) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.crowdTime = clock
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${SWING}`)
    if (!flashes) return
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFlash;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.0), vFlash * 0.75);\n#include <opaque_fragment>')
  }
  return material
}

const bodies = () => animate(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), true)
const SURVIVORS = bodies()
// Zombies and bosses, tinted by the difficulty.
export const UNDEAD = bodies()
const DEPTH = animate(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), false)

const matrix = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const place = new THREE.Vector3()
const size = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

// Characters that share a shape, drawn in a single call and animated on the GPU.
export class Crowd {
  readonly mesh: THREE.InstancedMesh
  private motion: THREE.InstancedBufferAttribute
  private readonly capacity: number
  private count = 0
  private shaded = 1

  constructor(geometry: THREE.BufferGeometry, capacity: number, material = SURVIVORS) {
    this.capacity = capacity
    this.motion = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4)
    this.motion.setUsage(THREE.DynamicDrawUsage)
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.customDepthMaterial = DEPTH
    this.mesh.castShadow = true
    this.mesh.frustumCulled = false
    // The far end of a horde is outside the shadow map.
    let all = 0
    this.mesh.onBeforeShadow = () => {
      all = this.mesh.count
      this.mesh.count = this.shaded
    }
    this.mesh.onAfterShadow = () => {
      this.mesh.count = all
    }
    this.wear(geometry)
  }

  wear(geometry: THREE.BufferGeometry) {
    geometry.setAttribute('motion', this.motion)
    this.mesh.geometry = geometry
  }

  begin() {
    this.count = 0
    this.shaded = 0
  }

  add(x: number, y: number, z: number, scale: number, facing: number, phase: number, pace: number, flash = 0, shaded = true, cheer = 0) {
    if (this.count >= this.capacity) return
    turn.setFromAxisAngle(UP, facing)
    matrix.compose(place.set(x, y, z), turn, size.setScalar(scale))
    this.mesh.setMatrixAt(this.count, matrix)
    this.motion.setXYZW(this.count, phase, pace, flash, cheer)
    this.count++
    if (shaded) this.shaded = this.count
  }

  end() {
    this.mesh.count = this.count
    this.mesh.visible = this.count > 0
    upload(this.mesh.instanceMatrix, this.count)
    upload(this.motion, this.count)
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.dispose()
  }
}

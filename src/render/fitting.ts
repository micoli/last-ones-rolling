import * as THREE from 'three'
import type { Outfit } from '../content/outfits.ts'
import { soldierGeometry } from './models/soldier.ts'
import { survivorGeometry } from './models/survivor.ts'

const TURN = 0.8

// A single survivor turning on the spot, to judge an outfit before paying for it.
export class Fitting {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 10)
  private readonly figure = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>(
    new THREE.BufferGeometry(),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  )
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches
  private frame = 0
  private last = 0

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    const sun = new THREE.DirectionalLight('#fff1cf', 2.6)
    sun.position.set(-2, 4, 3)
    this.camera.position.set(0, 1.35, 2.9)
    this.camera.lookAt(0, 0.62, 0)
    this.figure.rotation.y = 0.5
    this.scene.add(sun, new THREE.HemisphereLight('#ffffff', '#8d949e', 1.8), this.figure)
    this.frame = requestAnimationFrame(this.run)
  }

  dress(outfit: Outfit | null) {
    this.figure.geometry.dispose()
    this.figure.geometry = outfit ? soldierGeometry('smg', outfit) : survivorGeometry('smg')
  }

  resize(width: number, height: number) {
    if (width === 0 || height === 0) return
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.figure.geometry.dispose()
    this.figure.material.dispose()
    this.renderer.dispose()
  }

  private readonly run = (now: number) => {
    this.frame = requestAnimationFrame(this.run)
    if (!this.still && this.last) this.figure.rotation.y += (Math.min(100, now - this.last) / 1000) * TURN
    this.last = now
    this.renderer.render(this.scene, this.camera)
  }
}

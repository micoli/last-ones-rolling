import type * as THREE from 'three'

const SLOW_MS = 21
const SAMPLE = 90

interface Grade {
  ratio: number
  shadows: boolean
}

const GRADES: Grade[] = [
  { ratio: 2, shadows: true },
  { ratio: 1.5, shadows: true },
  { ratio: 1.5, shadows: false },
  { ratio: 1, shadows: false },
  { ratio: 0.75, shadows: false },
]

// Steps down when the device struggles, and never back up: a picture that keeps changing is worse than a plain one.
export class Quality {
  private grade = 0
  private total = 0
  private frames = 0
  private readonly renderer: THREE.WebGLRenderer
  private readonly sun: THREE.DirectionalLight

  constructor(renderer: THREE.WebGLRenderer, sun: THREE.DirectionalLight) {
    this.renderer = renderer
    this.sun = sun
    this.apply()
  }

  measure(milliseconds: number) {
    // A tab that comes back from the background says nothing about the device.
    if (milliseconds > 250) return
    this.total += milliseconds
    if (++this.frames < SAMPLE) return
    const slow = this.total / this.frames > SLOW_MS
    this.total = 0
    this.frames = 0
    if (!slow || this.grade === GRADES.length - 1) return
    this.grade++
    this.apply()
  }

  private apply() {
    const { ratio, shadows } = GRADES[this.grade]!
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, ratio))
    this.sun.castShadow = shadows
  }
}

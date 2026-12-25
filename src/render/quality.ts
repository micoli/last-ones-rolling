import type * as THREE from 'three'

const SLOW_MS = 21
const SAMPLE = 90
// A hiccup is not slowness: that share of the pictures must be late.
const LATE = 0.3
// Large screens with fine pixels would cost several times the price of a phone.
const MOST_PIXELS = 4_000_000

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
  private late = 0
  private frames = 0
  private width = 1
  private height = 1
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
    if (milliseconds > SLOW_MS) this.late++
    if (++this.frames < SAMPLE) return
    const slow = this.late > SAMPLE * LATE
    this.late = 0
    this.frames = 0
    if (!slow || this.grade === GRADES.length - 1) return
    this.grade++
    this.apply()
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.apply()
  }

  // Also builds the shaders without shadows, so that giving them up later does not freeze the picture.
  prepare(compile: () => void) {
    if (!this.sun.castShadow) return
    this.sun.castShadow = false
    compile()
    this.sun.castShadow = true
  }

  private apply() {
    const { ratio, shadows } = GRADES[this.grade]!
    const affordable = Math.sqrt(MOST_PIXELS / (this.width * this.height))
    this.renderer.setDrawingBufferSize(this.width, this.height, Math.min(devicePixelRatio, ratio, affordable))
    this.sun.castShadow = shadows
  }
}

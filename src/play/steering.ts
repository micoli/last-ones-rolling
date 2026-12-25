import { ROUTE_WIDTH } from '../content/rules.ts'

const EDGE = ROUTE_WIDTH / 2
const KEYS: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
const KEY_LEAD = 1.6

// Turns drags and arrow keys into the place the squad should go to.
export class Steering {
  target = 0
  private pointer: number | null = null
  private last = 0
  private readonly held = new Set<string>()
  private readonly surface: HTMLElement
  private readonly metresPerPixel: () => number

  constructor(surface: HTMLElement, metresPerPixel: () => number) {
    this.surface = surface
    this.metresPerPixel = metresPerPixel
    surface.addEventListener('pointerdown', this.press)
    addEventListener('pointermove', this.drag)
    addEventListener('pointerup', this.release)
    addEventListener('pointercancel', this.release)
    addEventListener('keydown', this.hold)
    addEventListener('keyup', this.letGo)
    addEventListener('blur', this.forget)
  }

  // Called once per step, with the place where the squad is.
  read(x: number) {
    let direction = 0
    for (const code of this.held) direction += KEYS[code]!
    if (direction !== 0) this.target = this.clamp(x + Math.sign(direction) * KEY_LEAD)
    return this.target
  }

  dispose() {
    this.surface.removeEventListener('pointerdown', this.press)
    removeEventListener('pointermove', this.drag)
    removeEventListener('pointerup', this.release)
    removeEventListener('pointercancel', this.release)
    removeEventListener('keydown', this.hold)
    removeEventListener('keyup', this.letGo)
    removeEventListener('blur', this.forget)
  }

  private readonly clamp = (x: number) => Math.min(EDGE, Math.max(-EDGE, x))

  private readonly press = (event: PointerEvent) => {
    this.pointer = event.pointerId
    this.last = event.clientX
  }

  private readonly drag = (event: PointerEvent) => {
    if (event.pointerId !== this.pointer) return
    this.target = this.clamp(this.target + (event.clientX - this.last) * this.metresPerPixel())
    this.last = event.clientX
  }

  private readonly release = (event: PointerEvent) => {
    if (event.pointerId === this.pointer) this.pointer = null
  }

  private readonly hold = (event: KeyboardEvent) => {
    if (event.code in KEYS) this.held.add(event.code)
  }

  private readonly letGo = (event: KeyboardEvent) => {
    this.held.delete(event.code)
  }

  private readonly forget = () => {
    this.held.clear()
    this.pointer = null
  }
}

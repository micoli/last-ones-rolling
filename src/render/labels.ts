import * as THREE from 'three'

const WIDTH = 256
const HEIGHT = 128

// A number drawn on a canvas, redrawn only when it changes.
export class Label {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private readonly canvas = document.createElement('canvas')
  private readonly texture: THREE.CanvasTexture
  private text = ''

  constructor(width: number) {
    this.canvas.width = WIDTH
    this.canvas.height = HEIGHT
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    const material = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthWrite: false, fog: false })
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 2), material)
    this.mesh.renderOrder = 3
  }

  write(text: string) {
    if (text === this.text) return
    this.text = text
    const context = this.canvas.getContext('2d')!
    context.clearRect(0, 0, WIDTH, HEIGHT)
    context.font = '900 104px Overpass, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineJoin = 'round'
    context.lineWidth = 18
    context.strokeStyle = '#17191d'
    context.fillStyle = '#ffffff'
    context.strokeText(text, WIDTH / 2, HEIGHT / 2 + 8, WIDTH - 20)
    context.fillText(text, WIDTH / 2, HEIGHT / 2 + 8, WIDTH - 20)
    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

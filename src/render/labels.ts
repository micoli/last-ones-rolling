import * as THREE from 'three'
import { upload } from './upload.ts'

const GLYPHS = '0123456789+−×÷'
const CELL = 112
const HEIGHT = 128
// A label is as wide as this many pixels of the atlas.
const WIDTH = 256
const FONT = '900 104px Overpass'
const CAPACITY = 320

const matrix = new THREE.Matrix4()

interface Entry {
  text: string
  x: number
  y: number
  z: number
  width: number
}

const glyphMaterial = (map: THREE.Texture) => {
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 glyph;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (glyph + uv) / vec2(${GLYPHS.length}.0, 2.0);`)
  }
  return material
}

// Every number of the scene, in a single call. Glyphs are drawn once: a value that changes costs nothing.
export class Labels {
  readonly mesh: THREE.InstancedMesh
  private readonly canvas = document.createElement('canvas')
  private readonly texture: THREE.CanvasTexture
  private readonly glyphs = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * 2), 2)
  private readonly advances: number[] = []
  private readonly entries: Entry[] = []
  private count = 0

  constructor() {
    this.canvas.width = CELL * GLYPHS.length
    this.canvas.height = HEIGHT * 2
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 4
    const shape = new THREE.PlaneGeometry(1, 1)
    this.glyphs.setUsage(THREE.DynamicDrawUsage)
    shape.setAttribute('glyph', this.glyphs)
    this.mesh = new THREE.InstancedMesh(shape, glyphMaterial(this.texture), CAPACITY)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 3
    this.draw()
    void document.fonts.load(FONT, GLYPHS).then(() => this.draw())
  }

  begin() {
    this.entries.length = 0
  }

  write(text: string, x: number, y: number, z: number, width: number) {
    this.entries.push({ text, x, y, z, width })
  }

  end() {
    this.count = 0
    this.entries.sort((a, b) => a.z - b.z)
    for (const entry of this.entries) {
      // Outlines first, or they would cover the figure before them.
      this.lay(entry, 1)
      this.lay(entry, 0)
    }
    this.mesh.count = this.count
    this.mesh.visible = this.count > 0
    upload(this.mesh.instanceMatrix, this.count)
    upload(this.glyphs, this.count)
  }

  private lay({ text, x, y, z, width }: Entry, row: number) {
    let length = 0
    for (const glyph of text) length += this.advances[GLYPHS.indexOf(glyph)] ?? 0
    const scale = width / WIDTH
    const squeeze = scale * Math.min(1, (WIDTH - 20) / length)
    let pen = -length / 2
    for (const glyph of text) {
      const index = GLYPHS.indexOf(glyph)
      if (index < 0 || this.count >= CAPACITY) continue
      const advance = this.advances[index]!
      matrix.makeScale(CELL * squeeze, HEIGHT * scale, 1).setPosition(x + (pen + advance / 2) * squeeze, y, z)
      this.mesh.setMatrixAt(this.count, matrix)
      this.glyphs.setXY(this.count++, index, row)
      pen += advance
    }
  }

  private draw() {
    const context = this.canvas.getContext('2d')!
    context.clearRect(0, 0, this.canvas.width, this.canvas.height)
    context.font = `${FONT}, sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineJoin = 'round'
    context.lineWidth = 18
    context.strokeStyle = '#17191d'
    context.fillStyle = '#ffffff'
    for (const [index, glyph] of [...GLYPHS].entries()) {
      const middle = (index + 0.5) * CELL
      this.advances[index] = context.measureText(glyph).width
      context.strokeText(glyph, middle, HEIGHT / 2 + 8)
      context.fillText(glyph, middle, HEIGHT * 1.5 + 8)
    }
    this.texture.needsUpdate = true
  }
}

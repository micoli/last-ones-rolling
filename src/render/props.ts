import * as THREE from 'three'

// Copies of a model along the route, sorted. Only those in sight are drawn: levels are far longer than the view.
export class PropRow {
  readonly mesh: THREE.InstancedMesh
  private readonly spots: THREE.Matrix4[]
  private readonly places: number[]
  private first = -1
  private last = -1

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, spots: THREE.Matrix4[]) {
    this.spots = spots.sort((a, b) => b.elements[14]! - a.elements[14]!)
    this.places = this.spots.map(({ elements }) => -elements[14]!)
    this.mesh = new THREE.InstancedMesh(geometry, material, spots.length)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.matrixAutoUpdate = false
  }

  show(from: number, to: number) {
    let first = 0
    while (first < this.places.length && this.places[first]! < from) first++
    let last = first
    while (last < this.places.length && this.places[last]! < to) last++
    if (first === this.first && last === this.last) return
    this.first = first
    this.last = last
    for (let index = first; index < last; index++) this.mesh.setMatrixAt(index - first, this.spots[index]!)
    this.mesh.count = last - first
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

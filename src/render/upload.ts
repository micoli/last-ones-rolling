import type * as THREE from 'three'

// Sends only the items in use to the graphics card, not the whole buffer.
export const upload = (attribute: THREE.BufferAttribute, count: number) => {
  if (count === 0) return
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0, count * attribute.itemSize)
  attribute.needsUpdate = true
}

import * as THREE from 'three'
import type { DifficultyId } from '../content/difficulty.ts'
import type { Mood } from './scenery.ts'

interface Atmosphere {
  // Multiplies red, green and blue. Zombies stay greenish: outfits come in every other colour.
  zombies: [number, number, number]
  sky: string
  ground: string
  sun: string
  // How far the setting moves towards these colours, from 0 to 1.
  blend: number
}

export const ATMOSPHERES: Record<DifficultyId, Atmosphere> = {
  easy: { zombies: [1, 1, 1], sky: '#ffffff', ground: '#ffffff', sun: '#ffffff', blend: 0 },
  medium: { zombies: [1.1, 0.92, 0.6], sky: '#f7b955', ground: '#a88a4a', sun: '#ffd08a', blend: 0.65 },
  hard: { zombies: [1.05, 0.72, 0.42], sky: '#d9602f', ground: '#7a5038', sun: '#ffab6b', blend: 0.8 },
  inferno: { zombies: [0.95, 0.48, 0.3], sky: '#8c1616', ground: '#3a1e1e', sun: '#ff8a5c', blend: 0.92 },
}

const mix = (from: string, to: string, share: number) => `#${new THREE.Color(from).lerp(new THREE.Color(to), share).getHexString()}`

// The haze keeps its distances: seeing less far would change the rules.
export const moodAt = (mood: Mood, difficulty: DifficultyId): Mood => {
  const { sky, ground, sun, blend } = ATMOSPHERES[difficulty]
  if (blend === 0) return mood
  return { ...mood, sky: mix(mood.sky, sky, blend), ground: mix(mood.ground, ground, blend), sun: mix(mood.sun, sun, blend) }
}

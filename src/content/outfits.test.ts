import { expect, it } from 'vitest'
import { COLORS } from './outfits.ts'

const hueAndSaturation = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255) as [number, number, number]
  const most = Math.max(r, g, b)
  const range = most - Math.min(r, g, b)
  if (range === 0) return { hue: 0, saturation: 0 }
  const sixth = most === r ? ((g - b) / range + 6) % 6 : most === g ? (b - r) / range + 2 : (r - g) / range + 4
  return { hue: sixth * 60, saturation: range / most }
}

it.each(Object.entries(COLORS))('%s cannot be taken for a zombie', (_, hex) => {
  const { hue, saturation } = hueAndSaturation(hex)
  expect(saturation > 0.2 && hue > 62 && hue < 170).toBe(false)
})

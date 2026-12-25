import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from '@playwright/test'

const OUT = resolve(import.meta.dirname, '../../public')

// A road running to the horizon, and the helmet of the last survivor. Everything that matters stays in the circle that icon masks keep.
const drawing = (scale: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#ffc61a"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path d="M206 70h100l150 442H56z" fill="#23262d"/>
    <path d="M249 92h14l5 58h-24zM241 186h30l4 48h-38z" fill="#fff"/>
    <path d="M118 372c0-82 60-140 138-140s138 58 138 140z" fill="#ff7a1a"/>
    <path d="M394 372c0-82-60-140-138-140 44 22 70 76 70 140z" fill="#d9590a"/>
    <path d="M230 222h52v150h-52z" fill="#fff3b0"/>
    <rect x="88" y="362" width="336" height="44" rx="22" fill="#ff7a1a"/>
    <path d="M88 390a22 22 0 0 0 22 16h292a22 22 0 0 0 22-16z" fill="#d9590a"/>
  </g>
</svg>
`

const svg = drawing(1)
writeFileSync(resolve(OUT, 'icon.svg'), svg)

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, size, source] of [
  ['icon-192', 192, svg],
  ['icon-512', 512, svg],
  ['icon-maskable-512', 512, drawing(0.8)],
  ['apple-touch-icon', 180, svg],
] as const) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${source}`)
  await page.screenshot({ path: resolve(OUT, `${name}.png`) })
}
await browser.close()

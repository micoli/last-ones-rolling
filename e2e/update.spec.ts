import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

// Serves the built game, whose service worker changes with each release.
const serveReleases = async () => {
  let release = 1
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url!, 'http://localhost')
    const file = pathname === '/' ? '/index.html' : pathname
    const body = await readFile(join('dist', file)).catch(() => null)
    if (!body) return response.writeHead(404).end()
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
    response.end(file === '/sw.js' ? `${body}\n// release ${release}` : body)
  })
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve))
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}/`,
    publish: () => {
      release++
    },
    close: () => {
      server.closeAllConnections()
      server.close()
    },
  }
}

const comeBack = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

const isControlled = (page: Page) => page.evaluate(() => navigator.serviceWorker.controller !== null)

for (const controlled of [false, true]) {
  test(`updates from the ${controlled ? 'next visits' : 'very first visit'}`, async ({ page }) => {
    const releases = await serveReleases()
    try {
      await page.goto(releases.url)
      await page.evaluate(() => navigator.serviceWorker.ready)
      if (controlled) await page.reload()
      await expect(page.getByRole('button', { name: /Jouer/ })).toBeVisible()
      expect(await isControlled(page)).toBe(controlled)
      const update = page.getByRole('button', { name: 'Mettre à jour' })
      releases.publish()
      await expect(async () => {
        await comeBack(page)
        await expect(update).toBeVisible({ timeout: 1000 })
      }).toPass()
      await Promise.all([page.waitForEvent('load', { timeout: 10_000 }), update.click()])
      await expect(page.getByRole('button', { name: /Jouer/ })).toBeVisible()
      await expect(update).toHaveCount(0)
      expect(await isControlled(page)).toBe(true)
    } finally {
      releases.close()
    }
  })
}

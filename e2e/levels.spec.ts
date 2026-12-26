import { expect, test } from '@playwright/test'

const KEY = 'last-ones-rolling.progress'
const NONE = { survivors: 0, damage: 0, rate: 0, coins: 0 }

test('opens the list at the level reached, and leafs through the others', async ({ page }) => {
  const progress = { stars: { easy: Array(204).fill(2) }, coins: 0, upgrades: NONE }
  await page.addInitScript(([key, value]) => localStorage.setItem(key!, value!), [KEY, JSON.stringify(progress)])
  await page.goto('/')
  await page.getByRole('button', { name: 'Niveaux' }).click()
  await expect(page.getByRole('button', { name: 'Niveau 205', exact: true })).toBeInViewport()
  await page.getByRole('button', { name: 'Niveaux précédents' }).click()
  await expect(page.getByRole('button', { name: 'Niveau 200', exact: true })).toBeEnabled()
  await page.getByRole('combobox', { name: 'Niveaux' }).selectOption({ label: '2301 – 2307' })
  await expect(page.getByRole('button', { name: 'Niveau 2307, verrouillé' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Niveaux suivants' })).toBeDisabled()
})

test('says when a level cannot be downloaded, and tries again', async ({ browser }) => {
  // Without a service worker, which would hold every level already.
  const context = await browser.newContext({ serviceWorkers: 'block', locale: 'fr-FR' })
  const page = await context.newPage()
  await page.route(/assets\/0-.*\.js/, (route) => route.abort())
  await page.goto('/')
  await page.getByRole('button', { name: /Jouer/ }).click()
  await expect(page.getByRole('dialog', { name: 'Niveau indisponible' })).toBeVisible()
  await page.unroute(/assets\/0-.*\.js/)
  await page.getByRole('button', { name: 'Réessayer' }).click()
  await expect(page.locator('.badge')).toBeVisible()
  await context.close()
})

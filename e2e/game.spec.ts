import { expect, type Page, test } from '@playwright/test'

const KEY = 'last-ones-rolling.progress'

const withProgress = (page: Page, progress: object) =>
  page.addInitScript(([key, value]) => localStorage.getItem(key!) ?? localStorage.setItem(key!, value!), [KEY, JSON.stringify(progress)])

const NONE = { survivors: 0, damage: 0, rate: 0, coins: 0 }

test('plays a level to its end, and keeps the reward', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Jouer/ }).click()
  await expect(page.getByText('Glisse le doigt')).toBeVisible()
  const result = page.getByRole('dialog')
  await expect(result).toBeVisible({ timeout: 150_000 })
  await expect(result.getByText(/\+\d+ pièces/)).toBeVisible()
  const coins = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).coins, KEY)
  expect(coins).toBeGreaterThan(0)
})

test('steers with a drag', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Jouer/ }).click()
  const badge = page.locator('.badge')
  await expect(badge).toBeVisible()
  const before = (await badge.boundingBox())!
  await page.mouse.move(180, 500)
  await page.mouse.down()
  await page.mouse.move(290, 500, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => (await badge.boundingBox())!.x).toBeGreaterThan(before.x + 40)
})

test('pauses, resumes after a countdown, and leaves', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Jouer/ }).click()
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.getByRole('button', { name: 'Reprendre' }).click()
  await expect(page.getByRole('status')).toHaveText('3')
  await expect(page.locator('.countdown')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Quitter le niveau' }).click()
  await expect(page.getByRole('heading', { name: /Last Ones/ })).toBeVisible()
})

test('opens only the levels reached', async ({ page }) => {
  await withProgress(page, { stars: [3, 2], coins: 0, upgrades: NONE })
  await page.goto('/')
  await page.getByRole('button', { name: 'Niveaux' }).click()
  await expect(page.getByRole('button', { name: 'Niveau 3', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Niveau 4, verrouillé' })).toBeDisabled()
})

test('keeps a separate progress for each difficulty', async ({ page }) => {
  await withProgress(page, { stars: { easy: [3, 2, 1], medium: [1] }, coins: 0, upgrades: NONE })
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Jouer/ })).toContainText('Niveau 4')
  await page.getByRole('button', { name: 'Moyen' }).click()
  await expect(page.getByRole('button', { name: /Jouer/ })).toContainText('Niveau 2')
  await page.getByRole('button', { name: 'Niveaux' }).click()
  await expect(page.getByRole('button', { name: 'Niveau 3, verrouillé' })).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('button', { name: /Jouer/ })).toContainText('Niveau 2')
})

test('buys an upgrade and remembers it', async ({ page }) => {
  await withProgress(page, { stars: [], coins: 100, upgrades: NONE })
  await page.goto('/')
  await page.getByRole('button', { name: 'Atelier' }).click()
  await page.getByRole('button', { name: /Renforts/ }).click()
  await expect(page.getByText('+1 au départ')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Atelier' }).click()
  await expect(page.getByText('+1 au départ')).toBeVisible()
})

test('tries an outfit for free, buys it after a confirmation, and keeps it', async ({ page }) => {
  await withProgress(page, { stars: [], coins: 10_500, upgrades: NONE })
  await page.goto('/')
  await page.getByRole('button', { name: 'Atelier' }).click()
  await page.getByRole('button', { name: 'Tenues' }).click()
  await page.getByRole('button', { name: /Forces spéciales/ }).click()
  await expect(page.getByRole('button', { name: 'Il manque 9500 pièces' })).toBeDisabled()
  await page.getByRole('button', { name: /Fantassin/ }).click()
  await page.getByRole('group', { name: 'Casque' }).getByRole('button', { name: 'Azur' }).click()
  await page.getByRole('button', { name: 'Acheter pour 10000 pièces' }).click()
  await page.getByRole('button', { name: 'Toucher encore pour payer 10000 pièces' }).click()
  await expect(page.getByLabel('500 pièces')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Atelier' }).click()
  await page.getByRole('button', { name: 'Tenues' }).click()
  await expect(page.getByLabel('Garde-robe').getByRole('button', { name: 'Fantassin' })).toHaveAttribute('aria-pressed', 'true')
})

test('speaks English on demand', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Réglages' }).click()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

test('offers to install when the browser allows it', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Jouer/ })).toBeVisible()
  await page.evaluate(() => {
    const offer = Object.assign(new Event('beforeinstallprompt'), {
      prompt: async () => {
        document.body.dataset.asked = 'yes'
      },
    })
    dispatchEvent(offer)
  })
  await page.getByRole('button', { name: 'Installer le jeu' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-asked', 'yes')
})

test('starts without a network once visited', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: /Jouer/ }).click()
  await expect(page.locator('.badge')).toBeVisible()
})

test('joins the leaderboard from the settings', async ({ page }) => {
  // The players of the real leaderboard must not meet this one.
  await page.routeWebSocket(/.*/, () => {})
  await withProgress(page, { stars: { easy: [3, 2] }, coins: 0, upgrades: NONE })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Classement' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Réglages' }).click()
  await page.getByRole('group', { name: 'Classement' }).getByRole('button', { name: 'Oui' }).click()
  await page.getByLabel('Pseudo').fill('Ada')
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('listitem')).toContainText(['Ada'])
  await page.getByRole('listitem').click({ force: true })
  await expect(page.getByRole('heading', { name: 'Classement' })).toBeVisible()
  await expect(page.getByRole('listitem')).toContainText(['Ada'])
  await expect(page.getByRole('listitem')).toContainText(['5'])
  await page.reload()
  await page.getByRole('button', { name: 'Classement' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
})

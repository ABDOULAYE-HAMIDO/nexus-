import { test, expect } from '@playwright/test'

test.describe('Opportunités - Candidature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche la liste des offres', async ({ page }) => {
    await page.goto('/opportunities')
    await expect(page.locator('h1')).toContainText('Opportunités')
  })

  test('affiche le détail d\'une offre', async ({ page }) => {
    await page.goto('/opportunities')
    const firstOffer = page.locator('a[href^="/opportunities/"]').first()
    if (await firstOffer.isVisible()) {
      await firstOffer.click()
      await expect(page.locator('button:has-text("Postuler")')).toBeVisible()
    }
  })

  test('ouvre le modal de candidature', async ({ page }) => {
    await page.goto('/opportunities/1')
    await page.click('button:has-text("Postuler")')
    await expect(page.locator('text=Lettre de motivation')).toBeVisible()
  })
})

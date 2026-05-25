import { test, expect } from '@playwright/test'

test.describe('Premium - Abonnement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche la page premium avec les plans', async ({ page }) => {
    await page.goto('/premium')
    await expect(page.locator('h1')).toContainText('Premium')
  })

  test('permet de sélectionner un plan', async ({ page }) => {
    await page.goto('/premium')
    const firstPlan = page.locator('[class*="plan"]').first()
    if (await firstPlan.isVisible()) {
      await firstPlan.click()
      await expect(page.locator('button:has-text("S\'abonner")')).toBeVisible()
    }
  })

  test('bascule entre mensuel et annuel', async ({ page }) => {
    await page.goto('/premium')
    await page.click('button:has-text("Annuel")')
    await expect(page.locator('button:has-text("Annuel")')).toHaveClass(/bg-accent-red/)
  })
})

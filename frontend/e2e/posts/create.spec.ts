import { test, expect } from '@playwright/test'

test.describe('Publications - Création', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche le composeur de publication', async ({ page }) => {
    await expect(page.locator('textarea[placeholder="Quoi de neuf ?"]')).toBeVisible()
  })

  test('crée une publication standard', async ({ page }) => {
    await page.fill('textarea[placeholder="Quoi de neuf ?"]', 'Ceci est un test de publication')
    await page.click('button:has-text("Publier")')
    await expect(page.locator('text=Ceci est un test de publication')).toBeVisible()
  })

  test('permet de changer le type de publication', async ({ page }) => {
    await page.click('button:has-text("Article")')
    await expect(page.locator('button:has-text("Article")')).toHaveClass(/bg-accent-red/)
  })

  test('permet de changer la visibilité', async ({ page }) => {
    await page.click('text=Public')
    await page.click('text=Réseau')
    await expect(page.locator('text=Réseau')).toBeVisible()
  })
})

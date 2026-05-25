import { test, expect } from '@playwright/test'

test.describe('Recherche', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche la barre de recherche', async ({ page }) => {
    await page.goto('/search')
    await expect(page.locator('input[placeholder*="Rechercher"]')).toBeVisible()
  })

  test('permet de saisir une requête', async ({ page }) => {
    await page.goto('/search')
    await page.fill('input[placeholder*="Rechercher"]', 'react')
    await expect(page.locator('input[placeholder*="Rechercher"]')).toHaveValue('react')
  })

  test('affiche les filtres de catégorie', async ({ page }) => {
    await page.goto('/search')
    await page.fill('input[placeholder*="Rechercher"]', 'developer')
    await expect(page.locator('button:has-text("Personnes")')).toBeVisible()
    await expect(page.locator('button:has-text("Communautés")')).toBeVisible()
  })

  test('permet de filtrer par catégorie', async ({ page }) => {
    await page.goto('/search')
    await page.fill('input[placeholder*="Rechercher"]', 'developer')
    await page.click('button:has-text("Personnes")')
    await expect(page.locator('button:has-text("Personnes")')).toHaveClass(/bg-accent-red/)
  })
})

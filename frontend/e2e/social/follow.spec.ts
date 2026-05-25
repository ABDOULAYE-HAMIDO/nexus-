import { test, expect } from '@playwright/test'

test.describe('Social - Abonnements', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche le bouton suivre sur un profil', async ({ page }) => {
    await page.goto('/profile/johndoe')
    await expect(page.locator('button:has-text("Suivre")')).toBeVisible()
  })

  test('permet de suivre un utilisateur', async ({ page }) => {
    await page.goto('/profile/johndoe')
    await page.click('button:has-text("Suivre")')
    await expect(page.locator('button:has-text("Suivi")')).toBeVisible()
  })

  test('permet de se désabonner', async ({ page }) => {
    await page.goto('/profile/johndoe')
    await page.click('button:has-text("Suivi")')
    await expect(page.locator('button:has-text("Suivre")')).toBeVisible()
  })
})

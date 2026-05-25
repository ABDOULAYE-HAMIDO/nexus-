import { test, expect } from '@playwright/test'

test.describe('Authentification - Connexion', () => {
  test('affiche le formulaire de connexion', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('h1')).toContainText('Connexion')
  })

  test('connexion réussie avec des identifiants valides', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/')
  })

  test('affiche une erreur avec des identifiants invalides', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'wrong@email.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    await expect(page.locator('[role="alert"]')).toBeVisible()
  })

  test('redirige vers la page d\'inscription', async ({ page }) => {
    await page.goto('/login')
    await page.click('a[href="/register"]')
    await expect(page).toHaveURL('/register')
  })
})

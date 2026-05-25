import { test, expect } from '@playwright/test'

test.describe('Inscription', () => {
  test('inscription complète avec email unique', async ({ page }) => {
    await page.goto('/register')
    await page.fill('[data-testid="email-input"]', `test.${Date.now()}@nexus.test`)
    await page.fill('[data-testid="username-input"]', `testuser${Date.now()}`)
    await page.fill('[data-testid="password-input"]', 'Password123!')
    await page.fill('[data-testid="password-confirm-input"]', 'Password123!')
    await page.click('[data-testid="register-submit"]')
    await expect(page).toHaveURL('/feed', { timeout: 10000 })
    await expect(page.locator('[data-testid="feed-container"]')).toBeVisible()
  })

  test('erreur si email déjà utilisé', async ({ page }) => {
    await page.goto('/register')
    await page.fill('[data-testid="email-input"]', 'existing@nexus.test')
    await page.fill('[data-testid="username-input"]', `newuser${Date.now()}`)
    await page.fill('[data-testid="password-input"]', 'Password123!')
    await page.fill('[data-testid="password-confirm-input"]', 'Password123!')
    await page.click('[data-testid="register-submit"]')
    await expect(page.locator('[data-testid="email-error"]')).toBeVisible()
  })
})

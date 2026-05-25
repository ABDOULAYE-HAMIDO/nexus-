import { test, expect } from '@playwright/test'

test.describe('Messagerie - Chat', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@nexus.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
  })

  test('affiche la liste des conversations', async ({ page }) => {
    await page.goto('/messages')
    await expect(page.locator('text=Messages')).toBeVisible()
  })

  test('permet de sélectionner une conversation', async ({ page }) => {
    await page.goto('/messages')
    const firstConversation = page.locator('[class*="conversation"]').first()
    if (await firstConversation.isVisible()) {
      await firstConversation.click()
      await expect(page.locator('textarea[placeholder="Écrire un message..."]')).toBeVisible()
    }
  })

  test('envoie un message', async ({ page }) => {
    await page.goto('/messages')
    const firstConversation = page.locator('[class*="conversation"]').first()
    if (await firstConversation.isVisible()) {
      await firstConversation.click()
      await page.fill('textarea[placeholder="Écrire un message..."]', 'Bonjour !')
      await page.click('button[type="submit"]')
      await expect(page.locator('text=Bonjour !')).toBeVisible()
    }
  })
})

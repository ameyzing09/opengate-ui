import { test, expect } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'

test.describe('login error handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.evaluate(() => {
      localStorage.clear()
      sessionStorage.clear()
    })
    await page.reload()
    await assertMobileHygiene(page)
    await expect(page.getByTestId('deployment-version')).toBeVisible()
  })

  test('shows API message for invalid credentials', async ({ page }) => {
    await page.route('**/api/v1/auth/login', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' }),
      })
    })

    const identifier = 'guard@opengate.local'
    await page.getByLabel(/email or id/i).fill(identifier)
    await page.getByLabel(/password|gate pin/i).fill('wrong-password')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page).toHaveURL(/\/login$/)
    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Invalid credentials')
    await expect(page.getByLabel(/email or id/i)).toHaveValue(identifier)
  })

  test('shows readable message for server failure', async ({ page }) => {
    await page.route('**/api/v1/auth/login', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal server error' }),
      })
    })

    await page.getByLabel(/email or id/i).fill('user@test.local')
    await page.getByLabel(/password|gate pin/i).fill('secret')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page).toHaveURL(/\/login$/)
    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/internal server error/i)
  })

  test('shows readable message for mocked network failure', async ({
    page,
  }) => {
    await page.route('**/api/v1/auth/login', (route) => route.abort('failed'))

    await page.getByLabel(/email or id/i).fill('user@test.local')
    await page.getByLabel(/password|gate pin/i).fill('secret')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page).toHaveURL(/\/login$/)
    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/network error/i)
  })
})

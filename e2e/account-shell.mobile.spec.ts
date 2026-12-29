import { test, expect } from '@playwright/test'
import { assertMobileHygiene, assertHeaderTapTargets } from './mobile-hygiene'
import { clearSession, login, RESIDENT_EMAIL } from './feature3-helpers'

test.describe('account shell', () => {
  test.beforeEach(async ({ page }) => {
    await clearSession(page)
  })

  test('resident switches language and signs out from account sheet', async ({
    page,
  }) => {
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    await assertMobileHygiene(page)
    await assertHeaderTapTargets(page)

    await page.getByTestId('app-shell-account').click()
    await expect(page.getByRole('heading', { name: /account/i })).toBeVisible()
    await assertMobileHygiene(page)

    await page.getByRole('tab', { name: 'मराठी' }).click()
    await expect(page.getByRole('heading', { name: /खाते/ })).toBeVisible()

    await page.getByRole('button', { name: /sign out|साइन आउट/i }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.goto('/home')
    await expect(page).toHaveURL(/\/login$/)
  })
})

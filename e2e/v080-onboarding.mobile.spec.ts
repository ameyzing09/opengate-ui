import { test, expect } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  RESIDENT_EMAIL,
  clearSession,
  login,
  primaryNav,
  stubApiProxy,
} from './feature3-helpers'

const CHAIRMAN_EMAIL = 'chairman@opengate.local'
const TREASURER_EMAIL = 'treasurer@opengate.local'
const GUARD_PIN = '654321'

test.describe('v0.8.1 society onboarding sub-route (mobile)', () => {
  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('chairman hub, guard QR sheet, back, and Operations nav', async ({
    page,
  }) => {
    await login(page, CHAIRMAN_EMAIL)
    await expect(page).toHaveURL(/\/committee/)
    await page.getByRole('button', { name: /society onboarding/i }).click()
    await expect(page).toHaveURL(/\/committee\/onboarding/)
    await assertMobileHygiene(page)

    await expect(
      page.getByRole('progressbar', { name: /flat activation progress/i }),
    ).toBeVisible({ timeout: 15_000 })

    await page.getByRole('button', { name: /preview structure/i }).click()
    await expect(page.getByText(/total/i).first()).toBeVisible({
      timeout: 15_000,
    })

    await page.getByRole('tab', { name: /^guards$/i }).click()
    await page.getByRole('button', { name: /create guard/i }).click()
    const stamp = Date.now()
    const guardName = `E2E Guard ${stamp}`
    const guardLogin = `9${String(stamp).slice(-9)}`
    await page.getByLabel(/display name/i).fill(guardName)
    await page.getByLabel(/phone or login id/i).fill(guardLogin)
    await page.getByLabel(/6-digit gate pin/i).fill(GUARD_PIN)
    const created = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/onboarding/guards') &&
        r.ok(),
    )
    await page.getByRole('button', { name: /save guard/i }).click()
    await created
    await page.getByRole('button', { name: /10-min setup qr/i }).click()
    await expect(page.getByText(/expires in/i)).toBeVisible({ timeout: 15_000 })
    await assertMobileHygiene(page)
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /close/i })
      .click()

    await page.getByRole('button', { name: /back to committee/i }).click()
    await expect(page).toHaveURL(/\/committee\/?$/)
    await primaryNav(page)
      .getByRole('button', { name: /^operations$/i })
      .click()
    await expect(page.getByText(/handover vault/i)).toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
  })

  test('treasurer and resident cannot open onboarding', async ({ page }) => {
    await login(page, TREASURER_EMAIL)
    await expect(page).toHaveURL(/\/committee/)
    await expect(
      page.getByRole('button', { name: /society onboarding/i }),
    ).toHaveCount(0)
    await page.goto('/committee/onboarding')
    await expect(page).toHaveURL(/\/committee\/?$/)

    await clearSession(page)
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    await page.goto('/committee/onboarding')
    await expect(page).toHaveURL(/\/home/)
  })
})

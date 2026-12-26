import { test, expect } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  GUARD_EMAIL,
  RESIDENT_EMAIL,
  assertNoPhoneInDom,
  clearSession,
  login,
  openGuardTools,
  stubApiProxy,
} from './feature3-helpers'

const SEEDED_PIN = '482910'
const UNKNOWN_PIN = '000000'
const CHECK_IN_OUT_URL = '**/api/v1/daily-help/check-in-out'

test.describe('Phase 1 Feature 3 daily help (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('guard checks Sunita in by PIN; resident B-304 sees arrival', async ({
    page,
  }) => {
    // Pin direction to IN so the result does not depend on prior seed state.
    await page.route(CHECK_IN_OUT_URL, async (route) => {
      const body = route.request().postDataJSON() as Record<string, unknown>
      await route.continue({
        postData: JSON.stringify({ ...body, direction: 'IN' }),
      })
    })

    await login(page, GUARD_EMAIL)
    await expect(page).toHaveURL(/\/gate/)
    await openGuardTools(page, 'Daily help')
    await expect(page.getByLabel('6-digit staff PIN')).toBeVisible()
    await assertMobileHygiene(page)

    await page.getByLabel('6-digit staff PIN').fill(SEEDED_PIN)
    const checkedIn = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/daily-help/check-in-out') &&
        r.ok(),
    )
    await page.getByRole('button', { name: /check in \/ out/i }).click()
    const sent = (await checkedIn).request().postDataJSON() as {
      clientIdempotencyKey: string
      pinOrQrToken: string
    }
    expect(sent.pinOrQrToken).toBe(SEEDED_PIN)
    expect(sent.clientIdempotencyKey).toMatch(/^[0-9a-f-]{36}$/i)

    const card = page.getByRole('status').filter({ hasText: 'CHECKED IN' })
    await expect(card).toBeVisible()
    await expect(card).toContainText('Sunita')
    await expect(card).toHaveCSS('opacity', '1') // entrance animation settled
    await assertNoPhoneInDom(page)
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    const strip = page.locator('section').filter({
      has: page.getByRole('heading', { name: /daily help today/i }),
    })
    await expect(
      strip.getByText(/Sunita \(Maid\) — Entered at/).first(),
    ).toBeVisible({ timeout: 15_000 })
    await assertNoPhoneInDom(page)
    await assertMobileHygiene(page)
  })

  test('invalid PIN shows a visible role=alert error', async ({ page }) => {
    await login(page, GUARD_EMAIL)
    await openGuardTools(page, 'Daily help')
    await page.getByLabel('6-digit staff PIN').fill(UNKNOWN_PIN)
    const rejected = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/daily-help/check-in-out') &&
        r.status() === 404,
    )
    await page.getByRole('button', { name: /check in \/ out/i }).click()
    await rejected

    const alert = page.locator('[role="alert"]')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/invalid or inactive/i)
    await expect(page.getByText('CHECKED IN')).toHaveCount(0)
    await assertMobileHygiene(page)
  })
})

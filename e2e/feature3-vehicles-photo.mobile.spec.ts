import { test, expect } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  GUARD_EMAIL,
  RESIDENT_EMAIL,
  assertNoPhoneInDom,
  clearSession,
  login,
  openGuardTools,
  primaryNav,
  stubApiProxy,
} from './feature3-helpers'

// 1×1 opaque PNG.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)

test.describe('Phase 1 Feature 3 vehicles & photo (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('guard finds MH 12 AB 1234 by partial plate without owner PII', async ({
    page,
  }) => {
    await login(page, GUARD_EMAIL)
    await openGuardTools(page, 'Vehicles')
    await assertMobileHygiene(page)

    const searched = page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        r.url().includes('/api/v1/vehicles/search?q=1234') &&
        r.ok(),
    )
    await page.getByLabel('Search by plate').fill('1234')
    const apiBody = JSON.stringify(await (await searched).json())

    const card = page.getByRole('listitem').filter({ hasText: 'MH 12 AB 1234' })
    await expect(card).toBeVisible()
    await expect(card).toContainText('B-304')
    await expect(page.getByText('MH 12 CD 5678')).toHaveCount(0)

    const piiRe = /phone|owner|email|resident|fullName|displayName/i
    expect(apiBody).not.toMatch(piiRe)
    expect(await page.locator('body').innerText()).not.toMatch(piiRe)
    await assertNoPhoneInDom(page)
    await assertMobileHygiene(page)
  })

  test('guard quick entry with photo; resident B-304 sees the thumbnail', async ({
    page,
  }) => {
    const visitorName = `E2E Photo ${Date.now()}`
    await login(page, GUARD_EMAIL)
    const flatsLoaded = page.waitForResponse(
      (r) =>
        r.url().includes('/api/v1/gate/flats-directory') && r.status() === 200,
    )
    await page.getByRole('button', { name: /quick entry/i }).click()
    await flatsLoaded
    const sheet = page.locator(BOTTOM_SHEET)
    await expect(
      page.getByRole('heading', { name: /quick entry/i, level: 2 }),
    ).toBeVisible()

    await sheet.getByRole('button', { name: 'B', exact: true }).click()
    await sheet.getByPlaceholder(/flat number/i).fill('304')
    await sheet.getByRole('button', { name: 'B-304' }).click()
    await sheet.getByPlaceholder(/visitor name/i).fill(visitorName)
    await sheet.locator('input[type="file"]').setInputFiles({
      name: 'visitor.png',
      mimeType: 'image/png',
      buffer: TINY_PNG,
    })
    await expect(sheet.locator('img').first()).toBeVisible()
    await expect(sheet.getByRole('alert')).toHaveCount(0)
    await assertMobileHygiene(page)

    const uploaded = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/gate/photos') &&
        r.ok(),
    )
    const created = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/gate/entries') &&
        r.ok(),
    )
    await sheet.getByRole('button', { name: /log entry/i }).click()
    await uploaded
    await created
    await expect(sheet).toHaveCount(0)
    await expect(
      page.getByRole('article').filter({ hasText: visitorName }),
    ).toBeVisible()
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, RESIDENT_EMAIL)
    await primaryNav(page)
      .getByRole('button', { name: /gate alerts/i })
      .click()
    const alertCard = page.getByRole('article').filter({ hasText: visitorName })
    await expect(alertCard).toBeVisible({ timeout: 15_000 })
    const thumb = alertCard.getByRole('button', { name: /view visitor photo/i })
    await expect(thumb).toBeVisible()
    await expect
      .poll(() =>
        thumb
          .locator('img')
          .evaluate((el) => (el as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0)
    await assertMobileHygiene(page)

    await thumb.click()
    await expect(
      page.getByRole('heading', { name: /visitor photo/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /close/i })
      .click()
    await expect(page.locator(BOTTOM_SHEET)).toHaveCount(0)
  })
})

import { test, expect, type Page } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  GUARD_EMAIL,
  RESIDENT_EMAIL,
  clearSession,
  login,
  primaryNav,
  stubApiProxy,
} from './feature3-helpers'

const CHAIRMAN_EMAIL = 'chairman@opengate.local'
const SECRETARY_EMAIL = 'secretary@opengate.local'

async function openCommitteeOps(page: Page, email: string): Promise<void> {
  await login(page, email)
  await page.waitForURL(/\/committee/)
  await primaryNav(page)
    .getByRole('button', { name: /^operations$/i })
    .click()
}

test.describe('Phase 1 Feature 5B governance (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('secretary: AMC alert and Apex Elevators service log', async ({
    page,
  }) => {
    await openCommitteeOps(page, SECRETARY_EMAIL)
    await page.getByRole('tab', { name: /vendors & amc/i }).click()
    await expect(page.getByText(/amc expiry alerts/i)).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText('Apex Elevators').first()).toBeVisible()
    await expect(page.getByText(/expiring soon/i).first()).toBeVisible()
    await page.getByRole('button', { name: 'Apex Elevators' }).click()
    await page.getByRole('button', { name: /log service/i }).click()
    const summary = `E2E visit ${Date.now()}`
    await page.getByLabel(/service date/i).fill('2026-12-22')
    await page.getByLabel(/summary/i).fill(summary)
    const logged = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/service-logs') &&
        r.ok(),
    )
    await page.getByRole('button', { name: /save log/i }).click()
    await logged
    await expect(page.getByText(summary)).toBeVisible({ timeout: 15_000 })
    await assertMobileHygiene(page)
  })

  test('chairman handover vault vs resident public docs only', async ({
    page,
  }) => {
    await openCommitteeOps(page, CHAIRMAN_EMAIL)
    await page.getByRole('tab', { name: /handover vault/i }).click()
    await expect(page.getByText(/society bylaws/i)).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText(/clubhouse blueprint/i)).toBeVisible()
    await expect(page.getByText(/public/i).first()).toBeVisible()
    await expect(page.getByText(/committee only/i).first()).toBeVisible()
    await expect(page.getByText(/committee handover/i)).toBeVisible()
    await page.getByRole('button', { name: /transfer committee role/i }).click()
    const transferSheet = page.locator(BOTTOM_SHEET)
    await expect(transferSheet.locator('select').first()).toBeVisible({
      timeout: 15_000,
    })
    expect(
      await transferSheet.locator('select').count(),
    ).toBeGreaterThanOrEqual(2)
    await transferSheet.getByRole('button', { name: /close/i }).click()
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, RESIDENT_EMAIL)
    await page.getByRole('button', { name: /accounts & society docs/i }).click()
    await page.getByRole('tab', { name: /society docs/i }).click()
    await expect(page.getByText(/society bylaws/i)).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText(/clubhouse blueprint/i)).toHaveCount(0)
    await expect(page.locator('body')).not.toContainText(/committee only/i)
  })

  test('guard has no ledger, vendor, or handover navigation', async ({
    page,
  }) => {
    await login(page, GUARD_EMAIL)
    await assertMobileHygiene(page)
    const body = await page.locator('body').innerText()
    expect(body).not.toMatch(
      /treasurer|handover vault|vendors & amc|defaulters|ledger/i,
    )
    await expect(
      page.getByRole('button', { name: /accounts & society docs/i }),
    ).toHaveCount(0)
    await primaryNav(page)
      .getByRole('button', { name: /^tools$/i })
      .click()
    const toolsText = await page.locator('main').innerText()
    expect(toolsText).not.toMatch(/vendor|handover|treasurer|ledger/i)
    await assertMobileHygiene(page)
  })
})

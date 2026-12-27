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

const SECRETARY_EMAIL = 'secretary@opengate.local'
const PDF_FIXTURE = Buffer.from('%PDF-1.4\n')

function waitOk(page: Page, method: string, part: string) {
  return page.waitForResponse(
    (r) => r.request().method() === method && r.url().includes(part) && r.ok(),
  )
}

async function openTenantKyc(page: Page): Promise<void> {
  await login(page, RESIDENT_EMAIL)
  await page.getByRole('button', { name: /society services/i }).click()
  await page.getByRole('button', { name: /my flat & kyc/i }).click()
  await page.getByRole('tab', { name: /tenant & kyc/i }).click()
}

async function loginCommittee(page: Page, identifier: string): Promise<void> {
  await page.goto('/login')
  await page.getByRole('textbox', { name: /email or id/i }).fill(identifier)
  await page.getByLabel(/password|gate pin/i).fill('Test@1234')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL(/\/committee/)
}

test.describe('Phase 1 Feature 5A KYC (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('B-304 upload shows Pending; secretary approves and previews', async ({
    page,
  }) => {
    await page.route('**/api/v1/kyc/documents/*/file', async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/pdf',
        body: PDF_FIXTURE,
      })
    })
    const uploadName = `e2e-kyc-${Date.now()}.pdf`
    await openTenantKyc(page)
    await page.getByRole('button', { name: /add tenant \/ kyc/i }).click()
    const addSheet = page.locator(BOTTOM_SHEET)
    await addSheet.getByRole('tab', { name: /upload kyc/i }).click()
    await addSheet.locator('select').selectOption('POLICE_VERIFICATION')
    await addSheet.locator('input[type="file"]').setInputFiles({
      name: uploadName,
      mimeType: 'application/pdf',
      buffer: PDF_FIXTURE,
    })
    const uploaded = waitOk(page, 'POST', '/api/v1/kyc/documents')
    await addSheet.getByRole('button', { name: /^save$/i }).click()
    await uploaded
    const residentDoc = page
      .locator('li')
      .filter({ hasText: /police verification/i })
      .filter({ hasText: /pending/i })
      .last()
    await expect(residentDoc).toBeVisible({ timeout: 15_000 })
    await assertMobileHygiene(page)

    await clearSession(page)
    await loginCommittee(page, SECRETARY_EMAIL)
    await primaryNav(page)
      .getByRole('button', { name: /^directory$/i })
      .click()
    await page.getByRole('tab', { name: /kyc & leases/i }).click()
    await expect(page.getByText(/A-101/).first()).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText(/asha tenant/i).first()).toBeVisible()
    await expect(page.getByText(/\d+ days left/i).first()).toBeVisible()
    await assertMobileHygiene(page)

    const pendingDoc = page
      .locator('li')
      .filter({ hasText: /police verification/i })
      .filter({ hasText: /pending/i })
      .last()
    await pendingDoc.getByRole('button', { name: /^view$/i }).click()
    await expect(page.locator(`${BOTTOM_SHEET} iframe`)).toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /close/i })
      .click()
    await pendingDoc.getByRole('button', { name: /^review$/i }).click()
    const reviewSheet = page.locator(BOTTOM_SHEET)
    const approved = waitOk(page, 'PATCH', '/review')
    await reviewSheet.getByRole('button', { name: /^approve$/i }).click()
    await approved
    await expect(page.locator(BOTTOM_SHEET)).toHaveCount(0)

    await clearSession(page)
    await openTenantKyc(page)
    const verifiedDoc = page
      .locator('li')
      .filter({ hasText: /police verification/i })
      .filter({ hasText: /verified/i })
      .last()
    await expect(verifiedDoc).toBeVisible({ timeout: 15_000 })
    await verifiedDoc.getByRole('button', { name: /^view$/i }).click()
    await expect(
      page.getByRole('heading', { name: /kyc document/i, level: 2 }),
    ).toBeVisible()
    await expect(page.locator(`${BOTTOM_SHEET} iframe`)).toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
  })

  test('guard UI has no directory or KYC navigation', async ({ page }) => {
    await login(page, GUARD_EMAIL)
    await assertMobileHygiene(page)
    const body = await page.locator('body').innerText()
    expect(body).not.toMatch(/\bdirectory\b/i)
    expect(body).not.toMatch(/my flat|tenant & kyc|kyc & leases/i)
    await expect(
      page.getByRole('button', { name: /^directory$/i }),
    ).toHaveCount(0)
    await primaryNav(page)
      .getByRole('button', { name: /^tools$/i })
      .click()
    await assertMobileHygiene(page)
    const toolsText = await page.locator('main').innerText()
    expect(toolsText).not.toMatch(/\bdirectory\b/i)
    expect(toolsText).not.toMatch(/kyc/i)
  })
})

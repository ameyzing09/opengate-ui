import { test, expect, type Page } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  RESIDENT_EMAIL,
  clearSession,
  login,
  stubApiProxy,
} from './feature3-helpers'

const TREASURER_EMAIL = 'treasurer@opengate.local'
const PDF_FIXTURE = Buffer.from('%PDF-1.4\n')

function waitOk(page: Page, method: string, part: string) {
  return page.waitForResponse(
    (r) => r.request().method() === method && r.url().includes(part) && r.ok(),
  )
}

async function loginTreasurer(page: Page): Promise<void> {
  await login(page, TREASURER_EMAIL)
  await page.waitForURL(/\/committee/)
  await expect(
    page.getByRole('heading', { name: /treasurer console/i }),
  ).toBeVisible({ timeout: 15_000 })
}

test.describe('Phase 1 Feature 5B ledger (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('treasurer ledger flow: defaulters, NOC, expense receipt', async ({
    page,
  }) => {
    await loginTreasurer(page)
    await page.getByRole('tab', { name: /defaulters/i }).click()
    const defaulterCard = page
      .locator('article:visible')
      .filter({ hasText: 'A-101' })
      .filter({ hasText: /unpaid bills/i })
    await expect(defaulterCard).toBeVisible({ timeout: 15_000 })
    await expect(defaulterCard.getByText(/overdue/i)).toBeVisible()
    await assertMobileHygiene(page)

    await page.getByRole('tab', { name: /^billing$/i }).click()
    const b304 = page.locator('article:visible').filter({ hasText: 'B-304' })
    await expect(b304).toBeVisible({ timeout: 15_000 })
    const nocPurpose = `E2E NOC ${Date.now()}`
    await b304.getByRole('button', { name: /issue noc/i }).click()
    const nocSheet = page.locator(BOTTOM_SHEET)
    await nocSheet.getByLabel(/purpose/i).fill(nocPurpose)
    const issued = waitOk(page, 'POST', '/noc')
    await nocSheet.getByRole('button', { name: /issue certificate/i }).click()
    await issued
    await assertMobileHygiene(page)

    const expenseTitle = `E2E expense ${Date.now()}`
    await page.getByRole('tab', { name: /^expenses$/i }).click()
    await page.getByRole('button', { name: /log expense/i }).click()
    const expenseSheet = page.locator(BOTTOM_SHEET)
    await expenseSheet.getByLabel(/title/i).fill(expenseTitle)
    await expenseSheet.getByLabel(/vendor name/i).fill('E2E Vendor')
    await expenseSheet.getByLabel(/amount/i).fill('2500')
    await expenseSheet.getByLabel(/expense date/i).fill('2026-12-20')
    await expenseSheet.locator('input[type="file"]').setInputFiles({
      name: 'receipt.pdf',
      mimeType: 'application/pdf',
      buffer: PDF_FIXTURE,
    })
    const saved = waitOk(page, 'POST', '/api/v1/ledger/expenses')
    await expenseSheet.getByRole('button', { name: /save expense/i }).click()
    await saved
    await expect(page.getByText(expenseTitle, { exact: true })).toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
  })

  test('resident B-304: paid bill, NOC, finances; no defaulters UI', async ({
    page,
  }) => {
    await login(page, RESIDENT_EMAIL)
    await page.getByRole('button', { name: /accounts & society docs/i }).click()
    await page.waitForURL(/\/home\/accounts/)
    await expect(
      page.getByText('2026-11', { exact: true }).first(),
    ).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText('Paid', { exact: true })).toBeVisible()
    const accountsText = await page.locator('main').innerText()
    expect(accountsText).not.toMatch(/defaulters/i)
    expect(accountsText).not.toMatch(/no certificates issued/i)

    await page.getByRole('tab', { name: /society finances/i }).click()
    await expect(page.getByText(/total collected/i)).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByText(/society expenses/i)).toBeVisible()
    await expect(page.getByText(/lift amc quarterly/i).first()).toBeVisible()
    await assertMobileHygiene(page)

    await page.getByRole('tab', { name: /society docs/i }).click()
    await expect(page.getByText(/society bylaws/i)).toBeVisible()
    await expect(page.getByText(/clubhouse blueprint/i)).toHaveCount(0)
    await expect(page.locator('body')).not.toContainText(/committee only/i)
  })

  test('mocked 409/500 ledger errors show role=alert banners', async ({
    page,
  }) => {
    await loginTreasurer(page)
    await page.getByRole('tab', { name: /^billing$/i }).click()
    const overdue = page.locator('article:visible').filter({ hasText: 'A-101' })
    await expect(overdue).toBeVisible({ timeout: 15_000 })
    await overdue.getByRole('button', { name: /issue noc/i }).click()
    const overdueSheet = page.locator(BOTTOM_SHEET)
    await expect(overdueSheet.getByRole('status')).toBeVisible()
    await expect(
      overdueSheet.getByRole('button', { name: /issue certificate/i }),
    ).toBeDisabled()
    await overdueSheet.getByRole('button', { name: /close/i }).click()

    await page.route('**/api/v1/ledger/flats/*/noc', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'PENDING_DUES_EXIST',
          message: 'Flat has pending maintenance dues',
        }),
      })
    })
    const eligible = page
      .locator('article:visible')
      .filter({ hasText: 'B-304' })
    await expect(eligible).toBeVisible({ timeout: 15_000 })
    await eligible.getByRole('button', { name: /issue noc/i }).click()
    const sheet = page.locator(BOTTOM_SHEET)
    await sheet.getByLabel(/purpose/i).fill('Blocked NOC')
    await sheet.getByRole('button', { name: /issue certificate/i }).click()
    const alert409 = page.locator('[role="alert"]')
    await expect(alert409).toBeVisible()
    await expect(alert409).toContainText('Flat has pending maintenance dues')
    await sheet.getByRole('button', { name: /close/i }).click()

    await page.unroute('**/api/v1/ledger/flats/*/noc')
    await page.route('**/api/v1/ledger/defaulters', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Ledger service unavailable' }),
      })
    })
    await page.getByRole('tab', { name: /defaulters/i }).click()
    const alert500 = page.locator('[role="alert"]')
    await expect(alert500).toBeVisible()
    await expect(alert500).toContainText(/unavailable|ledger/i)
    await assertMobileHygiene(page)
  })
})

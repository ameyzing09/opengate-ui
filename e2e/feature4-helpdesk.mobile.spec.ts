import { test, expect, type Page } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  RESIDENT_EMAIL,
  clearSession,
  login,
  primaryNav,
  stubApiProxy,
} from './feature3-helpers'

const SECRETARY_EMAIL = 'secretary@opengate.local'
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)

function waitOk(page: Page, method: string, part: string) {
  return page.waitForResponse(
    (r) => r.request().method() === method && r.url().includes(part) && r.ok(),
  )
}

async function loginCommittee(page: Page, identifier: string): Promise<void> {
  await page.goto('/login')
  await assertMobileHygiene(page)
  await page.getByRole('textbox', { name: /email or id/i }).fill(identifier)
  await page.getByLabel(/password|gate pin/i).fill('Test@1234')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL(/\/committee/)
}

async function openResidentServices(page: Page): Promise<void> {
  await login(page, RESIDENT_EMAIL)
  await page.getByRole('button', { name: /society services/i }).click()
  await expect(page).toHaveURL(/\/home\/services/)
  await expect(
    page.getByRole('heading', { name: /society services/i }),
  ).toBeVisible()
  await expect(page.locator('nav.fixed.bottom-0')).toHaveCount(0)
}

async function attachTinyPhoto(page: Page, name: string): Promise<void> {
  const sheet = page.locator(BOTTOM_SHEET)
  await sheet.locator('input[type="file"]').setInputFiles({
    name,
    mimeType: 'image/png',
    buffer: TINY_PNG,
  })
  await expect(sheet.locator('img').first()).toBeVisible()
}

test.describe('Phase 1 Feature 4 helpdesk (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('B-304 raises, secretary resolves, resident rates to CLOSED', async ({
    page,
  }) => {
    const title = `E2E Plumbing ${Date.now()}`
    await openResidentServices(page)
    await assertMobileHygiene(page)
    await page.getByRole('button', { name: /raise complaint/i }).click()
    await expect(
      page.getByRole('heading', { name: /raise a complaint/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)

    const sheet = page.locator(BOTTOM_SHEET)
    await sheet.getByRole('button', { name: /^Plumbing$/ }).click()
    await sheet.getByLabel(/short title/i).fill(title)
    await sheet.getByLabel(/describe the issue/i).fill('Kitchen sink drip')
    await attachTinyPhoto(page, 'issue.png')
    const uploaded = waitOk(page, 'POST', '/api/v1/helpdesk/photos')
    const created = waitOk(page, 'POST', '/api/v1/helpdesk/tickets')
    await sheet.getByRole('button', { name: /submit complaint/i }).click()
    await uploaded
    await created
    await expect(
      page.getByRole('article').filter({ hasText: title }),
    ).toBeVisible()
    await expect(page.locator(BOTTOM_SHEET)).toHaveCount(0)
    await assertMobileHygiene(page)

    await clearSession(page)
    await loginCommittee(page, SECRETARY_EMAIL)
    await primaryNav(page)
      .getByRole('button', { name: /^Operations$/ })
      .click()
    await assertMobileHygiene(page)
    const queueCard = page.getByRole('article').filter({ hasText: title })
    await expect(queueCard).toBeVisible({ timeout: 15_000 })
    await queueCard.getByRole('button', { name: /^Manage$/ }).click()
    await expect(page.locator(BOTTOM_SHEET)).toBeVisible()
    await assertMobileHygiene(page)
    await page.getByLabel(/assign to staff or vendor/i).fill('Ramesh Plumber')
    const assigned = waitOk(page, 'PATCH', '/assign')
    await page.getByRole('button', { name: /^Assign$/ }).click()
    await assigned
    await expect(page.locator(BOTTOM_SHEET)).toHaveCount(0)

    await queueCard.getByRole('button', { name: /^Manage$/ }).click()
    await page.getByLabel(/resolution note/i).fill('Washer replaced')
    await attachTinyPhoto(page, 'proof.png')
    await assertMobileHygiene(page)
    const proofUp = waitOk(page, 'POST', '/api/v1/helpdesk/photos')
    const resolved = waitOk(page, 'PATCH', '/status')
    await page.getByRole('button', { name: /mark resolved/i }).click()
    await proofUp
    await resolved

    await clearSession(page)
    await openResidentServices(page)
    const card = page.getByRole('article').filter({ hasText: title })
    await expect(card).toBeVisible({ timeout: 15_000 })
    await expect(card.getByText(/resolved/i)).toBeVisible()
    const thumb = card
      .getByRole('button', { name: /view ticket photo/i })
      .last()
    await expect(thumb).toBeVisible()
    await expect
      .poll(() =>
        thumb
          .locator('img')
          .evaluate((el) => (el as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0)
    await thumb.click()
    await expect(
      page.getByRole('heading', { name: /view ticket photo/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /close/i })
      .click()
    await card.getByRole('button', { name: /rate 5 stars/i }).click()
    const rated = waitOk(page, 'POST', '/rating')
    await card.getByRole('button', { name: /submit rating/i }).click()
    await rated
    await expect(card.getByText(/^Closed$/)).toBeVisible()
    await assertMobileHygiene(page)
  })

  test('mocked 500 on create shows a visible role=alert', async ({ page }) => {
    await openResidentServices(page)
    await page.route('**/api/v1/helpdesk/tickets', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Helpdesk unavailable' }),
      })
    })
    await page.getByRole('button', { name: /raise complaint/i }).click()
    const sheet = page.locator(BOTTOM_SHEET)
    await sheet.getByLabel(/short title/i).fill('Overflow')
    await sheet.getByLabel(/describe the issue/i).fill('Pipe burst')
    await sheet.getByRole('button', { name: /submit complaint/i }).click()
    const alert = sheet.locator('[role="alert"]')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/unavailable/i)
    await expect(sheet.getByLabel(/short title/i)).toHaveValue('Overflow')
    await assertMobileHygiene(page)
  })
})

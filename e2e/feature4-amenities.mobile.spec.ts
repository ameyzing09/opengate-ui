import { test, expect, type Page } from '@playwright/test'
import {
  assertMobileHygiene,
  assertNoResidentPhoneInDom,
} from './mobile-hygiene'
import {
  BOTTOM_SHEET,
  RESIDENT_EMAIL,
  clearSession,
  login,
  stubApiProxy,
} from './feature3-helpers'

const PII_RE = /A-101|Family gathering|Resident A-101|resident-a101|7700011122/i

const IST_OFFSET_MS = 5.5 * 3_600_000
const CLUBHOUSE_AMENITY_ID = '5eed0006-0000-4000-8000-000000000001'

/** Matches API `seedClubhouseWindow`: IST calendar day two days ahead of `now`. */
function seedDateKey(now = new Date()): string {
  return new Date(now.getTime() + IST_OFFSET_MS + 2 * 86_400_000)
    .toISOString()
    .slice(0, 10)
}

function istDateKeyOffset(key: string, deltaDays: number): string {
  const dayStart = new Date(`${key}T00:00:00.000+05:30`)
  const shifted = new Date(dayStart.getTime() + deltaDays * 86_400_000)
  return new Date(shifted.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10)
}

/** Seed runs on a rolling clock; allow ±1 IST day vs the current instant. */
function clubhouseSeedDateCandidates(now = new Date()): string[] {
  const anchor = seedDateKey(now)
  return [istDateKeyOffset(anchor, -1), anchor, istDateKeyOffset(anchor, 1)]
}

async function jumpClubhouseToSeededDay(page: Page): Promise<string> {
  for (const date of clubhouseSeedDateCandidates()) {
    const jumped = page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        r.url().includes(`${CLUBHOUSE_AMENITY_ID}/bookings?date=${date}`) &&
        r.ok(),
    )
    await page.getByLabel(/jump to date/i).fill(date)
    await jumped
    if (
      await page
        .getByText(/^Booked$/)
        .first()
        .isVisible()
    ) {
      return date
    }
  }
  throw new Error(
    'Seeded clubhouse booking not found — run prisma db seed in opengate-api',
  )
}

async function openAmenities(page: Page): Promise<string> {
  await login(page, RESIDENT_EMAIL)
  await page.getByRole('button', { name: /society services/i }).click()
  await expect(page).toHaveURL(/\/home\/services/)
  await page.getByRole('tab', { name: /^Amenities$/ }).click()
  await expect(page.locator('nav.fixed.bottom-0')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Clubhouse Hall' }),
  ).toBeVisible({
    timeout: 15_000,
  })
  await page.getByRole('button', { name: 'Clubhouse Hall' }).click()
  return jumpClubhouseToSeededDay(page)
}

async function assertNoA101Leak(page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  const html = await page.content()
  expect(text).not.toMatch(PII_RE)
  expect(html).not.toMatch(PII_RE)
  await assertNoResidentPhoneInDom(page)
}

test.describe('Phase 1 Feature 4 amenities (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('B-304 sees A-101 slot as Booked without PII, books, cancels', async ({
    page,
  }) => {
    const seedDate = await openAmenities(page)
    const dayLoaded = page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        r.url().includes(`${CLUBHOUSE_AMENITY_ID}/bookings?date=${seedDate}`) &&
        r.ok(),
    )
    await page.getByRole('button', { name: 'Badminton Court' }).click()
    await page.getByRole('button', { name: 'Clubhouse Hall' }).click()
    const cal = JSON.stringify(await (await dayLoaded).json())
    expect(cal).not.toMatch(PII_RE)
    await expect(page.getByText(/^Booked$/).first()).toBeVisible()
    await assertNoA101Leak(page)
    await assertMobileHygiene(page)

    const available = page.getByRole('button').filter({ hasText: /Available/ })
    await expect(available.first()).toBeVisible()
    await available.first().click()
    await expect(
      page.getByRole('heading', { name: /confirm booking/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    const booked = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/bookings') &&
        r.ok(),
    )
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /confirm booking/i })
      .click()
    await booked
    await expect(page.getByText(/your booking/i)).toBeVisible()
    await assertMobileHygiene(page)

    const cancelled = page.waitForResponse(
      (r) =>
        r.request().method() === 'PATCH' &&
        r.url().includes('/cancel') &&
        r.ok(),
    )
    await page
      .getByRole('button', { name: /^Cancel$/ })
      .first()
      .click()
    await cancelled
    await expect(page.getByText(/your booking/i)).toHaveCount(0)
    await assertNoA101Leak(page)
    await assertMobileHygiene(page)
  })

  test('mocked 409 conflict shows a visible role=alert banner', async ({
    page,
  }) => {
    await openAmenities(page)
    await page.route('**/api/v1/amenities/*/bookings', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'BOOKING_SLOT_CONFLICT',
          message: 'Selected time slot overlaps with an existing booking',
        }),
      })
    })
    await page
      .getByRole('button')
      .filter({ hasText: /Available/ })
      .first()
      .click()
    await expect(page.locator(BOTTOM_SHEET)).toBeVisible()
    await assertMobileHygiene(page)
    await page
      .locator(BOTTOM_SHEET)
      .getByRole('button', { name: /confirm booking/i })
      .click()
    const alert = page.locator('[role="alert"]')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/just booked|overlaps|conflict/i)
    await assertMobileHygiene(page)
  })
})

import { test, expect, type Page } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'

const PASSWORD = 'Test@1234'
const GUARD_EMAIL = 'guard@opengate.local'
const RESIDENT_EMAIL = 'resident-b304@opengate.local'
const CHAIRMAN_EMAIL = 'chairman@opengate.local'
const SECRETARY_EMAIL = 'secretary@opengate.local'

function futureDatetimeLocal(hoursAhead = 48): string {
  const d = new Date(Date.now() + hoursAhead * 3_600_000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function stubApiProxy(page: Page): Promise<void> {
  const raw = process.env.E2E_API_URL
  if (!raw) return
  const apiBase = raw.replace(/\/$/, '')
  await page.route('**/api/**', async (route) => {
    const src = new URL(route.request().url())
    const target = `${apiBase}${src.pathname}${src.search}`
    await route.continue({ url: target })
  })
}

async function login(
  page: Page,
  identifier: string,
  locale: 'en' | 'mr' = 'en',
): Promise<void> {
  await page.goto('/login')
  await assertMobileHygiene(page)
  if (locale === 'mr') {
    await page.getByRole('button', { name: 'मराठी' }).click()
  }
  await page.getByRole('textbox', { name: /email or id|ईमेल/i }).fill(identifier)
  await page.getByLabel(/password|gate pin|पासवर्ड/i).fill(PASSWORD)
  await page.getByRole('button', { name: /sign in|साइन इन/i }).click()
  await page.waitForURL(/\/(gate|home|committee)/)
}

async function clearSession(page: Page): Promise<void> {
  await page.goto('/login')
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
}

test.describe('Phase 1 Feature 2 governance (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  let noticeTitle = ''
  let pollQuestion = ''
  let guestName = ''
  let guestOtp = ''

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('Flow A — guest pass OTP, QR, guard verify & feed', async ({ page }) => {
    guestName = `E2E Guest ${Date.now()}`
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    await page
      .locator('nav[aria-label="Primary navigation"]')
      .getByRole('button', { name: /^Passes$|^पास$/i })
      .click()
    await assertMobileHygiene(page)

    await page.getByRole('button', { name: /create guest pass/i }).click()
    await expect(
      page.getByRole('heading', { name: /new guest pass/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    const passCreated = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/gate/passes') &&
        r.ok(),
    )
    const passListed = page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        r.url().includes('/api/v1/gate/passes') &&
        r.ok(),
    )
    await page.getByPlaceholder(/guest name/i).fill(guestName)
    await page.getByRole('button', { name: /create pass/i }).click()
    await passCreated
    await passListed

    const card = page.getByRole('article').filter({ hasText: guestName })
    await expect(card).toBeVisible()
    const otpText = await card.locator('p.text-3xl').textContent()
    expect(otpText?.trim()).toMatch(/^\d{6}$/)
    guestOtp = otpText?.trim() ?? ''
    await expect(card.getByLabel(/guest pass qr code/i)).toBeVisible()
    await expect(card.locator('svg')).toBeVisible()
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, GUARD_EMAIL)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gate')
    await page.getByRole('button', { name: 'मराठी' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('गेट')
    await assertMobileHygiene(page)

    await page.getByRole('button', { name: /OTP तपासा|verify otp/i }).click()
    const flatsLoaded = page.waitForResponse(
      (r) =>
        r.url().includes('/api/v1/gate/flats-directory') && r.status() === 200,
    )
    await flatsLoaded
    await page.getByPlaceholder(/flat|फ्लॅट/i).fill('304')
    await page.getByRole('button', { name: 'B-304' }).click()
    await page.getByPlaceholder(/OTP/i).fill(guestOtp)
    const verified = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/gate/passes/verify') &&
        r.ok(),
    )
    await page.getByRole('button', { name: /^तपासा$|^verify$/i }).click()
    await verified
    await expect(page.getByText(/पास योग्य|verified/i)).toBeVisible()

    await page.getByRole('button', { name: /गेट फीड|gate feed/i }).click()
    const feedCard = page.getByRole('article').filter({ hasText: guestName })
    await expect(feedCard).toBeVisible({ timeout: 15_000 })
    await assertMobileHygiene(page)
  })

  test('Flow B — chairman publish, resident read & vote, error alerts', async ({
    page,
  }) => {
    const stamp = Date.now()
    noticeTitle = `E2E Notice ${stamp}`
    pollQuestion = `E2E Poll ${stamp}?`

    await login(page, CHAIRMAN_EMAIL)
    await expect(page).toHaveURL(/\/committee/)
    await page.getByRole('button', { name: /notices & polls/i }).click()
    await assertMobileHygiene(page)

    await page.getByRole('button', { name: /new notice/i }).click()
    await page.getByPlaceholder(/title/i).fill(noticeTitle)
    await page
      .locator('textarea')
      .first()
      .fill('Scheduled maintenance details.')
    const noticePost = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/notices') &&
        r.ok(),
    )
    await page.getByRole('button', { name: /^publish$/i }).click()
    await noticePost
    await assertMobileHygiene(page)

    await page.getByRole('button', { name: /new poll/i }).click()
    await page.getByPlaceholder(/poll question/i).fill(pollQuestion)
    await page
      .locator('input[type="datetime-local"]')
      .fill(futureDatetimeLocal())
    const pollPost = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().includes('/api/v1/polls') &&
        r.ok(),
    )
    await page
      .getByRole('button', { name: /^publish$/i })
      .last()
      .click()
    await pollPost
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, RESIDENT_EMAIL)
    await page
      .locator('nav[aria-label="Primary navigation"]')
      .getByRole('button', { name: /^Notices$|^सूचना$/i })
      .click()
    await assertMobileHygiene(page)

    const noticeBtn = page.getByRole('button').filter({ hasText: noticeTitle })
    await expect(noticeBtn).toBeVisible({ timeout: 15_000 })
    const readPost = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        /\/api\/v1\/notices\/.+\/read$/.test(r.url()) &&
        r.ok(),
    )
    await noticeBtn.click()
    await readPost
    const readerSheet = page.locator(
      '.fixed.inset-x-0.bottom-0.z-50 .rounded-t-2xl',
    )
    await expect(readerSheet.getByText(/^read$/i)).toBeVisible()
    await readerSheet.getByRole('button', { name: /close/i }).click()
    await expect(noticeBtn.getByText(/^read$/i)).toBeVisible()

    await page.getByRole('tab', { name: /^polls$/i }).click()
    const pollCard = page.getByRole('article').filter({ hasText: pollQuestion })
    await expect(pollCard).toBeVisible({ timeout: 15_000 })
    const voteReq = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' && r.url().includes('/vote') && r.ok(),
    )
    await pollCard
      .getByRole('button', { name: /^yes\b/i })
      .first()
      .click()
    await voteReq
    await expect(
      pollCard.getByRole('button', { name: /yes\s+\d+%/i }),
    ).toBeVisible()
    const optionButtons = pollCard.getByRole('button')
    const count = await optionButtons.count()
    for (let i = 0; i < count; i += 1) {
      await expect(optionButtons.nth(i)).toBeDisabled()
    }
    await assertMobileHygiene(page)

    await page.route('**/api/v1/gate/entries/pending**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Pending feed unavailable' }),
      })
    })
    await page
      .locator('nav[aria-label="Primary navigation"]')
      .getByRole('button', { name: /^Gate alerts$|^गेट सूचना$/i })
      .click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('alert')).toContainText(/unavailable/i)
    await assertMobileHygiene(page)

    await clearSession(page)
    await login(page, GUARD_EMAIL)
    await page.route('**/api/v1/gate/passes/verify', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Verify service down' }),
      })
    })
    const flatsReady = page.waitForResponse(
      (r) =>
        r.url().includes('/api/v1/gate/flats-directory') && r.status() === 200,
    )
    await page.getByRole('button', { name: /verify otp/i }).click()
    await flatsReady
    await page.getByPlaceholder(/flat|search/i).fill('304')
    await expect(page.getByRole('button', { name: 'B-304' })).toBeVisible()
    await page.getByRole('button', { name: 'B-304' }).click()
    await page.getByPlaceholder(/\d|otp/i).fill('123456')
    await page.getByRole('button', { name: /^verify$/i }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('alert')).toContainText(/down|error/i)
    await assertMobileHygiene(page)
  })

  test('Flow C — chairman audit log vs secretary RBAC', async ({ page }) => {
    await login(page, CHAIRMAN_EMAIL)
    await expect(page).toHaveURL(/\/committee/)
    await page.getByRole('button', { name: /audit log/i }).click()
    await assertMobileHygiene(page)
    await expect(page.getByRole('article').first()).toBeVisible({
      timeout: 15_000,
    })

    await clearSession(page)
    await login(page, SECRETARY_EMAIL)
    await expect(page).toHaveURL(/\/committee/)
    await expect(page.getByRole('button', { name: /audit log/i })).toHaveCount(
      0,
    )
    await assertMobileHygiene(page)
  })
})

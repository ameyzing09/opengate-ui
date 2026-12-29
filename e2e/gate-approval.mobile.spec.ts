import { test, expect, type Page } from '@playwright/test'
import { RESIDENT_EMAIL, stubApiProxy } from './feature3-helpers'
import {
  assertMobileHygiene,
  assertNoResidentPhoneInDom,
} from './mobile-hygiene'

const PASSWORD = 'Test@1234'
const GUARD_EMAIL = 'guard@opengate.local'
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

test.describe('Phase 1 gate approval (mobile)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('Flow A — guard logs Amazon delivery for B-304 in Marathi', async ({
    page,
  }) => {
    await login(page, GUARD_EMAIL, 'mr')
    await expect(page).toHaveURL(/\/gate/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('गेट')
    await assertMobileHygiene(page)

    const flatsLoaded = page.waitForResponse(
      (response) =>
        response.url().includes('/api/v1/gate/flats-directory') &&
        response.status() === 200,
    )
    await page.getByRole('button', { name: 'जलद प्रवेश' }).click()
    await flatsLoaded
    await expect(
      page.getByRole('heading', { name: 'जलद प्रवेश', level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)

    await page.getByRole('tab', { name: 'डिलिव्हरी' }).click()
    await expect(
      page.getByRole('button', { name: 'B', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'B', exact: true }).click()
    await page.getByPlaceholder(/flat number|फ्लॅट/i).fill('304')
    await page.getByRole('button', { name: 'B-304' }).click()
    await page.getByRole('button', { name: 'Amazon', exact: true }).click()
    const entryCreated = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes('/api/v1/gate/entries') &&
        response.ok(),
    )
    await page.getByRole('button', { name: 'प्रवेश नोंदवा' }).click()
    await entryCreated

    const feedCard = page
      .getByRole('article')
      .filter({ hasText: 'Amazon' })
      .filter({ hasText: 'B-304' })
      .first()
    await expect(feedCard).toBeVisible()
    await expect(feedCard).toContainText('B-304')
    await assertNoResidentPhoneInDom(page)
    await assertMobileHygiene(page)
  })

  test('mistap guards — spotlight on home, deny arms, slide tap does not approve', async ({
    page,
  }) => {
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    const spotlight = page.getByRole('region', {
      name: /action needed at gate|गेटवर कारवाई|गेट पर कार्रवाई/i,
    })
    await expect(spotlight).toBeVisible({ timeout: 15_000 })
    await expect(spotlight.getByText('Amazon')).toBeVisible()
    await assertMobileHygiene(page)

    const card = spotlight

    await card.getByRole('button', { name: /^deny$/i }).click()
    await expect(
      card.getByRole('button', {
        name: /tap again to deny|पुन्हा टॅप करा|फिर टैप करें/i,
      }),
    ).toBeVisible()
    await expect(spotlight.getByText('Amazon')).toBeVisible()

    let patchSeen = false
    page.on('request', (req) => {
      if (
        req.method() === 'PATCH' &&
        req.url().includes('/decision') &&
        !patchSeen
      ) {
        patchSeen = true
      }
    })
    await card
      .getByRole('button', { name: /slide to approve|स्लाइड करा/i })
      .click()
    await page.waitForTimeout(400)
    expect(patchSeen).toBe(false)
    await expect(spotlight.getByText('Amazon')).toBeVisible()
    await assertMobileHygiene(page)
  })

  test('Flow B — resident leaves delivery at gate (two-tap guard)', async ({
    page,
  }) => {
    await login(page, RESIDENT_EMAIL)
    await expect(page).toHaveURL(/\/home/)
    const spotlight = page.getByRole('region', {
      name: /action needed at gate|गेटवर कारवाई|गेट पर कार्रवाई/i,
    })
    await expect(spotlight).toBeVisible({ timeout: 15_000 })
    await assertMobileHygiene(page)

    await expect(spotlight.getByText('Amazon')).toBeVisible()

    const leaveBtn = spotlight.getByRole('button', {
      name: /leave at gate|गेटवर ठेवा|गेट पर रखें/i,
    })
    await leaveBtn.click()
    await expect(
      spotlight.getByRole('button', {
        name: /tap again to leave|पुन्हा टॅप|फिर टैप करें/i,
      }),
    ).toBeVisible()
    await expect(spotlight.getByText('Amazon')).toBeVisible()

    const decision = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        response.url().includes('/decision') &&
        response.ok(),
    )
    await spotlight
      .getByRole('button', {
        name: /tap again to leave|ठेवण्यासाठी|रखने के लिए/i,
      })
      .click()
    await decision

    await expect(page.getByText(/decision saved|निर्णय जतन/i)).toBeVisible()
    await expect(spotlight.getByText('Amazon')).not.toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
  })
})

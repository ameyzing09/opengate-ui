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

function waitOk(page: Page, method: string, part: string) {
  return page.waitForResponse(
    (r) => r.request().method() === method && r.url().includes(part) && r.ok(),
  )
}

async function openMyFlat(page: Page): Promise<void> {
  await login(page, RESIDENT_EMAIL)
  await page.getByRole('button', { name: /society services/i }).click()
  await page.getByRole('button', { name: /my flat & kyc/i }).click()
  await expect(page).toHaveURL(/\/home\/my-flat/)
}

async function loginCommittee(page: Page, identifier: string): Promise<void> {
  await page.goto('/login')
  await page.getByRole('textbox', { name: /email or id/i }).fill(identifier)
  await page.getByLabel(/password|gate pin/i).fill('Test@1234')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL(/\/committee/)
}

test.describe('Phase 1 Feature 5A directory (mobile 390×844)', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(async ({ page }) => {
    await stubApiProxy(page)
    await clearSession(page)
  })

  test('B-304 family sheet: seed data, add/remove emergency contact', async ({
    page,
  }) => {
    const contactName = `E2E Contact ${Date.now()}`
    await openMyFlat(page)
    await expect(page.getByText('Resident B-304')).toBeVisible()
    await expect(page.getByText('Spouse B-304')).toBeVisible()
    await expect(page.getByText('Bruno')).toBeVisible()
    await expect(page.getByText('Neighbour C-202')).toBeVisible()

    const contacts = page.locator('section').filter({
      has: page.getByRole('heading', { name: /emergency contacts/i }),
    })
    await contacts.getByRole('button', { name: /\+ add/i }).click()
    const sheet = page.locator(BOTTOM_SHEET)
    await expect(
      page.getByRole('heading', { name: /add emergency contact/i, level: 2 }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    await sheet.getByLabel(/contact name/i).fill(contactName)
    await sheet.getByLabel(/^relation$/i).fill('Cousin')
    await sheet.getByLabel(/^phone$/i).fill('9811110399')
    const created = waitOk(page, 'POST', '/emergency-contacts')
    await sheet.getByRole('button', { name: /^save$/i }).click()
    await created
    await expect(page.getByText(contactName)).toBeVisible()
    await assertMobileHygiene(page)

    const row = page.locator('li').filter({ hasText: contactName })
    await row.getByRole('button', { name: /^remove$/i }).click()
    await row.getByRole('button', { name: /confirm remove/i }).click()
  })

  test('secretary filters B-304 in directory detail sheet', async ({
    page,
  }) => {
    await loginCommittee(page, SECRETARY_EMAIL)
    await primaryNav(page)
      .getByRole('button', { name: /^directory$/i })
      .click()
    await expect(
      page.getByRole('heading', { name: /^directory$/i }),
    ).toBeVisible()
    await assertMobileHygiene(page)
    await page.getByRole('button', { name: 'B', exact: true }).click()
    await page.getByPlaceholder(/search flat label/i).fill('304')
    await page.getByRole('button').filter({ hasText: 'B-304' }).click()
    const sheet = page.locator(BOTTOM_SHEET)
    await expect(sheet).toBeVisible()
    await expect(sheet.getByText('Resident B-304')).toBeVisible({
      timeout: 15_000,
    })
    await assertMobileHygiene(page)
    await sheet.getByRole('button', { name: /close/i }).click()
  })

  test('mocked 500 on add contact shows role=alert', async ({ page }) => {
    await openMyFlat(page)
    await page.route(
      '**/api/v1/directory/flats/**/emergency-contacts',
      async (route) => {
        if (route.request().method() !== 'POST') {
          await route.continue()
          return
        }
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Directory unavailable' }),
        })
      },
    )
    const contacts = page.locator('section').filter({
      has: page.getByRole('heading', { name: /emergency contacts/i }),
    })
    await contacts.getByRole('button', { name: /\+ add/i }).click()
    const sheet = page.locator(BOTTOM_SHEET)
    await sheet.getByLabel(/contact name/i).fill('Fail Contact')
    await sheet.getByLabel(/^relation$/i).fill('Friend')
    await sheet.getByLabel(/^phone$/i).fill('9811110000')
    await sheet.getByRole('button', { name: /^save$/i }).click()
    const alert = sheet.locator('[role="alert"]')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/unavailable/i)
    await expect(sheet.getByLabel(/contact name/i)).toHaveValue('Fail Contact')
    await assertMobileHygiene(page)
  })
})

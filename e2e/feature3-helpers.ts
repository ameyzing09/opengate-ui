import { expect, type Locator, type Page } from '@playwright/test'
import { assertMobileHygiene } from './mobile-hygiene'

export const PASSWORD = 'Test@1234'
export const GUARD_EMAIL = 'guard@opengate.local'
/** Matches `resident@opengate.local` in opengate-api `prisma/seed.ts`. */
export const RESIDENT_EMAIL = 'resident@opengate.local'

export const BOTTOM_SHEET = '.fixed.inset-x-0.bottom-0.z-50 .rounded-t-2xl'

/** Indian mobile numbers, with or without +91, not embedded in longer digits. */
const PHONE_RE = /(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/

export async function stubApiProxy(page: Page): Promise<void> {
  const raw = process.env.E2E_API_URL
  if (!raw) return
  const apiBase = raw.replace(/\/$/, '')
  await page.route('**/api/**', async (route) => {
    const src = new URL(route.request().url())
    const target = `${apiBase}${src.pathname}${src.search}`
    const response = await route.fetch({ url: target })
    await route.fulfill({ response })
  })
}

export async function clearSession(page: Page): Promise<void> {
  await page.goto('/login')
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
}

export async function login(page: Page, identifier: string): Promise<void> {
  await page.goto('/login')
  await assertMobileHygiene(page)
  await page.getByRole('textbox', { name: /email or id/i }).fill(identifier)
  await page.getByLabel(/password|gate pin/i).fill(PASSWORD)
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL(/\/(gate|home|committee)/)
}

export function primaryNav(page: Page): Locator {
  return page.locator('nav[aria-label="Primary navigation"]')
}

export async function openGuardTools(
  page: Page,
  section: 'Daily help' | 'Vehicles',
): Promise<void> {
  await primaryNav(page)
    .getByRole('button', { name: /^Tools$/ })
    .click()
  await page.getByRole('button', { name: section, exact: true }).click()
}

/** Visible text and serialized DOM must contain no phone numbers. */
export async function assertNoPhoneInDom(page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  const html = await page.content()
  expect(text).not.toMatch(PHONE_RE)
  expect(html).not.toMatch(PHONE_RE)
}

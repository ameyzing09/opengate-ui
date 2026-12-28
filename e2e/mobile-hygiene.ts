import type { Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'

const TAP_MIN_PX = 44

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const ok = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  )
  expect(ok).toBe(true)
}

/** `ok` when root is gone or every visible button meets tap size. */
async function tapTargetsState(
  root: Locator,
  rootSelector: string,
): Promise<string> {
  if (!(await root.isVisible().catch(() => false))) return 'ok'
  const buttons = root.locator('button:visible')
  const count = await buttons.count()
  for (let i = 0; i < count; i += 1) {
    const box = await buttons.nth(i).boundingBox()
    if (box === null) {
      return `tap target ${i} in ${rootSelector} unsettled`
    }
    const width = Math.ceil(box.width)
    const height = Math.ceil(box.height)
    if (width < TAP_MIN_PX || height < TAP_MIN_PX) {
      return `tap target ${i} in ${rootSelector} too small (${width}×${height})`
    }
  }
  return 'ok'
}

async function assertTapTargets(
  page: Page,
  rootSelector: string,
): Promise<void> {
  const root = page.locator(rootSelector)
  await expect
    .poll(() => tapTargetsState(root, rootSelector), { timeout: 8_000 })
    .toBe('ok')
}

const BOTTOM_SHEET_ROOT = '.fixed.inset-x-0.bottom-0.z-50 .rounded-t-2xl'

export async function assertHeaderTapTargets(page: Page): Promise<void> {
  const header = page.locator('[data-testid="app-shell-header"]')
  if (await header.isVisible().catch(() => false)) {
    await assertTapTargets(page, '[data-testid="app-shell-header"]')
  }
}

export async function assertMobileHygiene(page: Page): Promise<void> {
  await assertNoHorizontalOverflow(page)
  await assertHeaderTapTargets(page)
  await assertTapTargets(page, 'nav.fixed.bottom-0')
  const sheetOpen = await page
    .locator(BOTTOM_SHEET_ROOT)
    .isVisible()
    .catch(() => false)
  if (sheetOpen) {
    await assertTapTargets(page, BOTTOM_SHEET_ROOT)
  }
}

export async function assertNoResidentPhoneInDom(page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\+91\d{10}/)
  expect(text).not.toMatch(/\b9\d{9}\b/)
}

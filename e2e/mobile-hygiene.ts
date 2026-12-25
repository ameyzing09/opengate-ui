import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

const TAP_MIN_PX = 44

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const ok = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  )
  expect(ok).toBe(true)
}

async function assertTapTargets(
  page: Page,
  rootSelector: string,
): Promise<void> {
  const buttons = page.locator(`${rootSelector} button:visible`)
  const count = await buttons.count()
  for (let i = 0; i < count; i += 1) {
    const box = await buttons.nth(i).boundingBox()
    expect(box, `tap target ${i} in ${rootSelector}`).not.toBeNull()
    const width = Math.ceil(box?.width ?? 0)
    const height = Math.ceil(box?.height ?? 0)
    expect(width).toBeGreaterThanOrEqual(TAP_MIN_PX)
    expect(height).toBeGreaterThanOrEqual(TAP_MIN_PX)
  }
}

export async function assertMobileHygiene(page: Page): Promise<void> {
  await assertNoHorizontalOverflow(page)
  await assertTapTargets(page, 'nav.fixed.bottom-0')
  const sheetOpen = await page
    .locator('h2')
    .filter({ hasText: /जलद प्रवेश|Quick entry/ })
    .isVisible()
    .catch(() => false)
  if (sheetOpen) {
    await assertTapTargets(
      page,
      '.fixed.inset-x-0.bottom-0.z-50 .rounded-t-2xl',
    )
  }
}

export async function assertNoResidentPhoneInDom(page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\+91\d{10}/)
  expect(text).not.toMatch(/\b9\d{9}\b/)
}

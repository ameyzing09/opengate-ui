import type { Page } from '@playwright/test'

/** Switch UI language via the AppShell account sheet (mobile-first). */
export async function switchLanguageInAccount(
  page: Page,
  label: string,
): Promise<void> {
  await page.getByTestId('app-shell-account').click()
  await page.getByRole('tab', { name: label }).click()
  await page.locator('button.fixed.inset-0.z-50.bg-black\\/40').click()
}

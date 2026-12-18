import type { Page } from '@playwright/test'
export const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().click()
export async function register(page: Page, name = 'operator') {
  await press(page, 'New Game')
  await page
    .getByRole('button', { name: /Empty slot/ })
    .first()
    .click()
  await page.getByLabel('Operator name').fill(name)
  await press(page, 'Start shift')
}
export async function startShift(page: Page) {
  await register(page)
  await press(page, 'Skip intro')
  await press(page, 'Power on')
  await press(page, 'Skip tutorial')
}
export async function firstMail(page: Page) {
  const check = page.getByRole('button', { name: 'Check mail now' })
  if (await check.isVisible()) await check.click()
  await press(page, 'Contract')
}

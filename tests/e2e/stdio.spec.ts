import { startShift } from './operator'
import { test, expect } from '@playwright/test'

test('musl buffered file after exit, SIGKILL and fflush before SIGKILL', async ({ page }) => {
  await page.goto('/')
  await startShift(page)
  const screen = page.locator('.xterm-rows')
  await expect(page.getByText('Linux Online')).toBeVisible({ timeout: 40000 })
  await expect(screen).toContainText('root@atlas')
  await page.getByRole('button', { name: 'Terminal', exact: true }).click()
  const run = async (code: string) => {
    await page.keyboard.type(code)
    await page.keyboard.press('Enter')
  }
  await run('cc -Wall /C06-experiment.c -o demo && ./demo')
  await expect(screen).toContainText(/exit\(0\)\s+buffered\s+6 bytes\s+normal.log/)
  await expect(screen).toContainText(/SIGKILL\s+buffered\s+0 bytes\s+killed.log/)
  await expect(screen).toContainText(/SIGKILL\s+fflush\s+6 bytes\s+flushed.log/)
  await run(
    "printf 'TX-42\\n' > expected; cmp expected normal.log && cmp expected flushed.log && test ! -s killed.log && echo MATCH",
  )
  await expect(screen).toContainText(/MATCH\s*MATCH\s*root@atlas/)
  await page.screenshot({ path: 'test-results/stdio.png' })
})

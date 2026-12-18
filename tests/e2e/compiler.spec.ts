import { startShift } from './operator'
import { test, expect } from '@playwright/test'
test('native x86 compile and run', async ({ page }) => {
  await page.goto('/')
  await startShift(page)
  await expect(page.getByText('Linux Online')).toBeVisible({ timeout: 40000 })
  await page.getByRole('button', { name: 'Terminal', exact: true }).click()
  const shell = page.locator('.xterm-rows')
  await expect(shell).toContainText('root@atlas')
  await page.keyboard.type('clear; cc -v')
  await page.keyboard.press('Enter')
  await expect(shell).toContainText('i386 Linux')
  const start = Date.now()
  for (const cmd of [
    "echo '#include <stdio.h>' > probe.c",
    "echo '#include <unistd.h>' >> probe.c",
    "echo '#include <fcntl.h>' >> probe.c",
    'echo \'int main(void){printf("guest %d bits, uid %d\\n",8*sizeof(int*),getuid());return 0;}\' >> probe.c',
    'cc -Wall -o probe probe.c && ./probe',
  ]) {
    await page.keyboard.type(cmd)
    await page.keyboard.press('Enter')
  }
  await expect(shell).toContainText('guest 32 bits, uid 0')
  console.log('type, compile and run (ms)', Date.now() - start)
  await page.screenshot({ path: 'test-results/compiler.png' })
})

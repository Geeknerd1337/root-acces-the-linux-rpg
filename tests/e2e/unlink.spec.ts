import { startShift } from './operator'
import { test, expect } from '@playwright/test'

test('Linux tmpfs retains an unlinked file until the last close', async ({ page }) => {
  await page.goto('/')
  await startShift(page)
  await expect(page.getByText('Linux Online')).toBeVisible({ timeout: 40000 })
  const screen = page.locator('.xterm-rows')
  await expect(screen).toContainText('root@atlas')
  await page.getByRole('button', { name: 'Terminal', exact: true }).click()
  const run = async (command: string) => {
    await page.keyboard.type(command)
    await page.keyboard.press('Enter')
  }
  await run('mkdir /tmp/lab; mount -t tmpfs -o size=4m ghost /tmp/lab; cd /tmp/lab')
  await expect(screen).toContainText('root@atlas:/tmp/lab')
  await run('df -k /tmp/lab; dd if=/dev/zero of=old.log bs=65536 count=48')
  await expect(screen).toContainText('48+0 records out')
  await run('exec 8<>old.log; rm old.log; readlink /proc/$$/fd/8; du -k .; df -k /tmp/lab')
  await expect(screen).toContainText(/old.log \(deleted\)\s*0\s+\./)
  await expect(screen).toContainText(/4096\s+3072\s+1024/)
  await run('exec 8>&-; df -k /tmp/lab; echo shell=$$')
  await expect(screen).toContainText(/shell=\d+/)
  await expect(screen).toContainText(/old.log \(deleted\).*4096\s+0\s+4096/s)
})

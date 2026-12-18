import { startShift } from './operator'
import { test, expect } from '@playwright/test'
import { writeArchive } from './archive-solutions'

test('Linux offset lab, backup CLI and fresh inputs on repeated checks', async ({ page }) => {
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
  await run('sh -e /C07-setup.sh && cd /work/archive && ./offsets')
  await expect(screen).toContainText('Offsets: a=3 dup=3 separate=1')
  await writeArchive(run)
  await run(
    'clear; cc main.c archive.c -o archivist && ./archivist sample.bin trial && cmp sample.bin trial && ls -l trial',
  )
  await expect(screen).toContainText('Caller offset: 3 -> 3')
  await expect(screen).toContainText('-rw-------')
  const names = new Set<string>()
  for (let i = 1; i <= 2; i++) {
    await run(
      `clear; sh -ex /C07-validate.sh 2>trace; echo check${i}=$?; grep tag= trace; grep size= trace; tail trace; cat build.log`,
    )
    await expect(screen).toContainText('check' + i + '=0')
    await expect(screen).toContainText(/tag=[a-f0-9-]{12}/)
    await expect(screen).toContainText(/size=\d{5,6}/)
    const size = Number((await screen.textContent())!.match(/size=(\d+)/)![1])
    expect(size).toBeGreaterThan(65536)
    expect(size).toBeLessThanOrEqual(131072)
    names.add((await screen.textContent())!.match(/tag=[a-f0-9-]{12}/g)!.at(-1)!)
  }
  expect(names.size).toBe(2)
})

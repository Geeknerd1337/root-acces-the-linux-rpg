import { test, expect, type Page } from '@playwright/test'
import { createHash } from 'node:crypto'
import { press, register, startShift } from './operator'

async function shot(page: Page, name: string) {
  await page.waitForTimeout(520)
  await page.screenshot({ path: 'test-results/' + name + '.png' })
}
const online = (page: Page) =>
  expect(page.getByText('Linux Online')).toBeVisible({ timeout: 45000 })
async function run(page: Page, code: string) {
  await press(page, 'Terminal')
  await page.keyboard.type(code)
  await page.keyboard.press('Enter')
}

test('page turns stay within the manual at desktop sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await register(page)
  await press(page, 'Skip intro')
  await expect(page.getByRole('button', { name: 'Handbook', exact: true })).toHaveCount(2)
  await press(page, 'Handbook')
  await press(page, 'Open handbook')
  await press(page, 'Paths & navigation')
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.getByRole('heading', { name: 'Paths & navigation' })).toBeVisible()
    await page.waitForTimeout(320)
    if (width === 1280) {
      expect(
        await page.getByRole('article').evaluate((el) => {
          const leaf = el.parentElement!
          leaf.scrollTop = 100
          return leaf.scrollTop
        }),
      ).toBeGreaterThan(0)
    }
    const overflow = await page.getByRole('button', { name: 'Next page' }).evaluate(
      (button) =>
        new Promise<number>((resolve) => {
          const start = performance.now()
          let peak = 0
          if (button instanceof HTMLButtonElement) button.click()
          function sample() {
            const root = document.documentElement
            peak = Math.max(peak, root.scrollWidth - innerWidth, root.scrollHeight - innerHeight)
            if (performance.now() - start < 500) requestAnimationFrame(sample)
            else resolve(peak)
          }
          requestAnimationFrame(sample)
        }),
    )
    expect(overflow).toBe(0)
    await expect(page.getByRole('heading', { name: 'Finding files & text' })).toBeVisible()
    await press(page, 'Previous page')
  }
})

test('first shift, timed mail, payment, upgrade and resume', async ({ page }) => {
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const click = (name: string) => press(page, name)
  const shell = page.locator('.xterm-rows')
  let boots = 0
  page.on('request', (r) => {
    if (r.url().endsWith('/vm/operator.cpio')) boots++
  })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'New Game' })).toBeEnabled()
  await shot(page, 'title')
  await page.setViewportSize({ width: 1920, height: 1080 })
  await shot(page, 'title-hd')
  await click('New Game')
  await shot(page, 'profiles')
  await page
    .getByRole('button', { name: /Empty slot/ })
    .first()
    .click()
  await page.getByLabel('Operator name').fill('Moss')
  await click('Start shift')
  await shot(page, 'intro')
  await click('Next →')
  await click('Next →')
  await click('Take a seat →')
  await page.setViewportSize({ width: 1440, height: 900 })
  await shot(page, 'power')
  expect(boots).toBe(0)
  await expect(page.getByText('Linux Online')).toHaveCount(0)
  const started = Date.now()
  await click('Power on')
  await online(page)
  console.log('Power to online ms', Date.now() - started)
  await expect(page.getByText('Lost paperwork')).toHaveCount(0)
  await shot(page, 'welcome')
  await click('Open packet')
  await click('Focus terminal')
  await click('Check file')
  await expect(page.getByRole('status')).toContainText('Save /work')
  await run(page, 'pwd > /work/location && cat location')
  await expect(shell).toContainText('/work')
  await click('Check file')
  await click('Open handbook')
  await click('Paths & navigation')
  await click('Bookmark page')
  await shot(page, 'manual')
  const grip = page.getByRole('button', { name: 'Move handbook' })
  const from = (await grip.boundingBox())!
  await page.mouse.move(from.x + 40, from.y + 10)
  await page.mouse.down()
  await page.mouse.move(from.x - 325, from.y - 20, { steps: 12 })
  await page.mouse.up()
  await expect.poll(async () => (await grip.boundingBox())!.x).toBeLessThan(from.x - 300)
  await click('Next page')
  await expect(page.getByRole('heading', { name: 'Finding files & text' })).toBeVisible()
  await shot(page, 'moved')
  const folio = (await page.getByTitle(/Drag the page number/).boundingBox())!
  await page.mouse.move(folio.x + folio.width / 2, folio.y + 10)
  await page.mouse.down()
  await page.mouse.move(folio.x, folio.y + 10, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByRole('heading', { name: 'Pipes & redirection' })).toBeVisible()
  await click('Previous page')
  await expect(page.getByRole('heading', { name: 'Finding files & text' })).toBeVisible()
  await grip.focus()
  await page.keyboard.press('PageUp')
  await expect(page.getByRole('heading', { name: 'Paths & navigation' })).toBeVisible()
  await page.keyboard.press('Home')
  await expect.poll(async () => (await grip.boundingBox())!.x).toBeCloseTo(from.x, 0)
  await click('Terminal')
  await click('Put handbook away')
  await click('Terminal')
  await expect(page.getByText(/Waiting for dispatch/)).toBeVisible()
  await page.keyboard.type('echo held')
  await expect(page.getByText(/NEW TRANSMISSION/)).toBeVisible()
  await expect(page.locator('.xterm-helper-textarea')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(shell).toContainText('held')
  await shot(page, 'incoming')
  await page.getByRole('button', { name: /Northstar Logistics.*Lost paperwork/ }).click()
  await page.setViewportSize({ width: 1920, height: 1080 })
  await shot(page, 'offer-hd')
  await expect(page.getByRole('button', { name: 'Handbook', exact: true })).toHaveCount(1)
  const terminal = page.locator('#terminal')
  const narrow = (await terminal.boundingBox())!.width
  await click('Hide contract pane')
  await expect(page.getByRole('region', { name: 'Dispatch' })).toHaveCount(0)
  const dispatch = page.locator('#dispatch-pane')
  await expect(dispatch).toHaveJSProperty('inert', true)
  await expect(dispatch.locator('> div')).not.toBeInViewport()
  await dispatch
    .locator('button')
    .first()
    .evaluate((button) => button.focus())
  await expect(page.getByRole('button', { name: 'Show contract pane' })).toBeFocused()
  expect((await terminal.boundingBox())!.width).toBeGreaterThan(narrow)
  await run(page, 'echo pane-$((9+8))')
  await expect(shell).toContainText('pane-17')
  await shot(page, 'pane-hidden')
  await click('Show contract pane')
  await expect(dispatch).toHaveJSProperty('inert', false)
  await expect(page.getByRole('region', { name: 'Dispatch' })).toBeInViewport()
  await expect(shell).toContainText('pane-17')
  expect((await terminal.boundingBox())!.width).toBe(narrow)
  await click('Accept contract')
  await expect(page.getByRole('button', { name: 'Submit work' })).toBeEnabled()
  await run(
    page,
    "awk '/^Invoice:/ {print $2}' records/dispatch/west/run-42 > out/invoice.txt; cat out/invoice.txt",
  )
  await expect(shell).toContainText('NS-')
  await click('Submit work')
  await expect(page.getByText(/CONTRACT COMPLETE/)).toBeVisible()
  await expect(page.locator('header b').first()).toHaveText('$140')
  await shot(page, 'settled')
  await click('Inspect receipt →')
  await expect(page.getByRole('dialog')).toContainText('+$40.00')
  await click('Close')
  await click('Market')
  await click('Buy theme · $120')
  await click('Close')
  await click('Career')
  await shot(page, 'career')
  await click('Close')
  await click('Handbook')
  await shot(page, 'cover')
  await click('Bookmarks')
  await click('Paths & navigation')
  await shot(page, 'upgraded')
  expect(boots).toBe(1)
  await page.reload()
  await click('Continue')
  await online(page)
  await expect(page.locator('header b').first()).toHaveText('$20')
  await expect(page.locator('[data-theme=dusk]')).toBeVisible()
  await expect(page.getByText(/Northstar Logistics \/ C02/)).toHaveCount(1, { timeout: 15000 })
  await page.reload()
  await click('Continue')
  await expect(page.getByText(/Northstar Logistics \/ C02/)).toHaveCount(1)
  await expect(page.getByText(/CONTRACT COMPLETE/)).toHaveCount(0)
  await expect(page.getByText('1 REP', { exact: true })).toBeVisible()
})

test('legacy operator and C04 backup migrate once, new slots stay isolated', async ({ page }) => {
  const click = (name: string) => press(page, name)
  await page.goto('/mark.svg')
  const code = 'int old_shift = 1988;\n'
  await page.evaluate(
    async (file) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('unixrpg', 1)
        req.onupgradeneeded = () => req.result.createObjectStore('profiles')
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction('profiles', 'readwrite')
          tx.objectStore('profiles').put(
            {
              version: 1,
              cash: 140,
              reputation: 1,
              done: ['C01'],
              hints: { C01: 2, C02: 0, C03: 0 },
              active: null,
              font: 15,
              notes: 'saved',
              owned: false,
              dusk: false,
              attempts: 0,
              understood: false,
            },
            'operator',
          )
          tx.objectStore('profiles').put(file, 'source:C04')
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onerror = () => reject(tx.error)
        }
      }),
    {
      version: 1,
      id: 'C04',
      size: code.length,
      savedAt: Date.now(),
      hash: createHash('sha256').update(code).digest('hex'),
      data: Buffer.from(code).toString('base64'),
    },
  )
  await page.goto('/')
  await click('Load Game')
  await click('Rename operator')
  await page.getByLabel('Operator name').fill('Echo')
  await click('Save name')
  await expect(page.getByRole('button', { name: /Echo.*140/ })).toBeVisible()
  await shot(page, 'slots')
  page.once('dialog', (d) => d.dismiss())
  await click('Delete Echo')
  await click('← Back')
  await click('New Game')
  await page.getByRole('button', { name: /Echo.*140/ }).click()
  await page.getByLabel('Operator name').fill('Accident')
  page.once('dialog', (d) => d.dismiss())
  await click('Start shift')
  await expect(page.getByRole('button', { name: /Echo.*140/ })).toBeVisible()
  await click('← Back')
  await click('Settings')
  await click('Mute audio')
  await click('← Back')
  await startShift(page)
  await online(page)
  await click('Backups')
  await expect(page.getByText('No backup yet')).toHaveCount(3)
  await click('Close')
  await click('Settings')
  await expect(page.getByText('Unmute')).toBeVisible()
  page.once('dialog', (d) => d.accept())
  await click('Return to title')
  await click('Load Game')
  page.once('dialog', (d) => d.accept())
  await click('Delete operator')
  await expect(page.getByText('Empty slot', { exact: true })).toHaveCount(2)
  await page.reload()
  await click('Continue')
  await online(page)
  await expect(page.locator('header b').first()).toHaveText('$140')
  await run(page, 'cat copy.c')
  await expect(page.locator('.xterm-rows')).toContainText('old_shift = 1988')
  await click('Handbook')
  await click('Notebook')
  await expect(page.getByRole('textbox', { name: 'Notebook' })).toHaveValue('saved')
})

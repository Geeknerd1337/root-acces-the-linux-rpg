import { startShift, press } from './operator'
import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'

test('source backups survive reload and reboot inside real Linux', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const click = (name: string) => button(name).click()
  const online = () => expect(page.getByText('Linux Online')).toBeVisible({ timeout: 40000 })
  const screen = page.locator('.xterm-rows')
  const notice = page.getByRole('dialog').getByRole('status')
  async function command(line: string) {
    await click('Terminal')
    await page.keyboard.type(line)
    await page.keyboard.press('Enter')
  }
  const sha = (text: string) => createHash('sha256').update(text).digest('hex')
  const files = [
    ['C04', 'copy.c', 'int main(void) { return 42; }\n'],
    ['C06', 'ledger/record.c', '// café\r\n/* $(touch injected) */'],
    ['C07', 'archive/archive.c', 'x'.repeat(16384)],
  ]
  async function verify() {
    await command('clear')
    for (const [, path, text] of files) {
      await command('sha256sum ' + path)
      await expect(screen).toContainText(sha(text))
    }
    await command(
      'cc copy.c -o trial && ./trial; echo restored-$?; test ! -e injected && echo safe',
    )
    await expect(screen).toContainText(/restored-42\s*safe/)
  }
  await page.goto('/')
  await startShift(page)
  await online()
  await command("mkdir -p ledger archive; echo 'int main(void) { return 42; }' > copy.c")
  await command("printf '// caf\\303\\251\\r\\n/* $(touch injected) */' > ledger/record.c")
  await command(
    "head -c 16384 /dev/zero | tr '\\000' x > archive/archive.c; wc -c archive/archive.c",
  )
  await expect(screen).toContainText(/16384\s+archive\/archive.c/)
  await click('Backups')
  for (const [id, path] of files) {
    await click('Back up ' + path.split('/').pop())
    await expect(notice).toContainText(id + ' saved')
  }
  await page.screenshot({ path: 'test-results/backups.png' })
  await click('Close')
  await command('echo unsaved > copy.c; touch gone; cat copy.c')
  await expect(screen).toContainText(/unsaved\s*root@atlas/)
  await page.reload()
  await press(page, 'Continue')
  await online()
  await expect(page.getByText('Restored 3 source files.')).toBeVisible()
  await verify()
  await command('ls gone')
  await expect(screen).toContainText('No such file')
  await command('echo newer > copy.c; cat copy.c')
  await expect(screen).toContainText(/newer\s*root@atlas/)
  page.on('dialog', (d) => d.accept())
  await click('Settings')
  await click('Reboot Linux')
  await online()
  await verify()
  await page.screenshot({ path: 'test-results/restored.png' })
  await click('Backups')
  await click('Delete backup of record.c')
  await expect(notice).toContainText('backup deleted')
  await expect(button('Restore record.c')).toBeDisabled()
  await click('Close')
  await command('clear; sha256sum ledger/record.c')
  await expect(screen).toContainText(sha(files[1][2]))
  // Simulate a damaged IndexedDB record in this isolated browser context.
  await page.evaluate(async () => {
    const request = indexedDB.open('unixrpg')
    await new Promise<void>((resolve, reject) => {
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('profiles', 'readwrite')
        const store = tx.objectStore('profiles')
        const owner = store.get('slot:1')
        owner.onsuccess = () => {
          const key = owner.result.id + ':source:C07'
          const get = store.get(key)
          get.onsuccess = () => store.put({ ...get.result, hash: '0'.repeat(64) }, key)
        }
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
        tx.onabort = () => reject(tx.error)
      }
    })
  })
  await page.reload()
  await press(page, 'Continue')
  await online()
  await expect(page.getByText(/Could not restore C07/)).toBeVisible()
  await command('sha256sum copy.c; ls archive/archive.c ledger/record.c')
  await expect(screen).toContainText(sha(files[0][2]))
  await expect(screen).toContainText(/archive.c: No such file/)
  await expect(screen).toContainText(/record.c: No such file/)
  await click('Backups')
  await expect(button('Restore archive.c')).toBeDisabled()
  await expect(page.getByText(/Damaged backup/)).toBeVisible()
  await click('Close')
  await click('Settings')
  await click('Reset profile and Linux')
  await online()
  await page.reload()
  await press(page, 'Continue')
  await online()
  await click('Backups')
  await expect(page.getByText('No backup yet')).toHaveCount(3)
  await click('Close')
  await command('ls copy.c')
  await expect(screen).toContainText('No such file')
})

test('rejected files and cancelled replacements preserve the last good backup', async ({
  page,
}) => {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
  const notice = page.getByRole('dialog').getByRole('status')
  const screen = page.locator('.xterm-rows')
  async function run(code: string) {
    await click('Terminal')
    await page.keyboard.type(code)
    await page.keyboard.press('Enter')
  }
  await page.goto('/')
  await startShift(page)
  await expect(page.getByText('Linux Online')).toBeVisible({ timeout: 40000 })
  await click('Backups')
  await click('Back up copy.c')
  await expect(notice).toContainText('File missing')
  await click('Close')
  await run('echo first > copy.c')
  await click('Backups')
  await click('Back up copy.c')
  await expect(notice).toContainText('C04 saved')
  await click('Close')
  await run('echo second > copy.c')
  await click('Backups')
  page.once('dialog', (d) => d.dismiss())
  await click('Back up copy.c')
  page.once('dialog', (d) => d.dismiss())
  await click('Restore copy.c')
  await click('Close')
  await run('cat copy.c')
  await expect(screen).toContainText(/copy.c\s*second\s*root@atlas/)
  page.on('dialog', (d) => d.accept())
  for (const [code, error] of [
    ['head -c 16385 /dev/zero > copy.c', '16 KiB'],
    ['printf "A\\000B" > copy.c', 'UTF-8'],
    ['ln copy.c other', 'Links'],
    ['rm copy.c; ln -s other copy.c', 'Links'],
  ]) {
    await run(code)
    await click('Backups')
    await click('Back up copy.c')
    await expect(notice).toContainText(error)
    await click('Close')
  }
  await click('Backups')
  await click('Restore copy.c')
  await expect(notice).toContainText('Links')
  await click('Close')
  await run('readlink copy.c; wc -c other; rm copy.c')
  await expect(screen).toContainText(/other\s*3\s+other/)
  await click('Backups')
  await click('Restore copy.c')
  await expect(notice).toContainText('C04 restored in Linux')
  await click('Close')
  await run('cat copy.c; sh -e /source.sh restore C04 bad YWJj; echo digest-$?; cat copy.c')
  await expect(screen).toContainText(/first\s*digest-5\s*first/)
})

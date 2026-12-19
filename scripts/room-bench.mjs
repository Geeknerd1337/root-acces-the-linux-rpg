import { chromium } from '@playwright/test'
import { cpus, totalmem } from 'node:os'
import { spawn } from 'node:child_process'
const flat = process.argv.includes('--flat')
const browser = await chromium.launch({ channel: 'chrome', args: flat ? ['--disable-webgl'] : [] })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const session = await p.context().newCDPSession(p)
  const host = await browser.newBrowserCDPSession()
  const gpu = (await host.send('SystemInfo.getInfo')).gpu
  console.log(
    cpus()[0].model,
    totalmem() / 2 ** 30,
    browser.version(),
    gpu.auxAttributes.glRenderer,
  )
  await session.send('Performance.enable')
  const proc = async () =>
    Object.fromEntries(
      (await host.send('SystemInfo.getProcessInfo')).processInfo.map((q) => [q.id, q]),
    )
  async function sample(label, move = false) {
    const readings = []
    const meter = spawn(
      'nvidia-smi',
      ['--query-gpu=utilization.gpu,memory.used', '--format=csv,noheader,nounits', '-lms', '300'],
      { windowsHide: true },
    )
    meter.on('error', () => {})
    meter.stdout.on('data', (buf) => {
      for (const row of String(buf).trim().split('\n'))
        if (row.includes(',')) readings.push(row.split(',').map(Number))
    })
    const before = await proc(),
      start = performance.now()
    const timing = p.evaluate(
      () =>
        new Promise((resolve) => {
          const frames = [],
            begin = performance.now()
          const draws = []
          const gl = globalThis.WebGL2RenderingContext.prototype
          const original = gl.drawElements
          let calls = 0,
            triangles = 0
          gl.drawElements = function (...args) {
            calls++
            triangles += args[1] / 3
            return original.apply(this, args)
          }
          let last = begin
          function frame(t) {
            if (calls) draws.push([calls, triangles])
            calls = triangles = 0
            if (t > last) frames.push(t - last)
            last = t
            if (t - begin < 3000) requestAnimationFrame(frame)
            else {
              gl.drawElements = original
              resolve({
                drawn: draws.length,
                peakDraws: Math.max(0, ...draws.map((d) => d[0])),
                peakTriangles: Math.max(0, ...draws.map((d) => d[1])),
                hz: Math.round((frames.length * 1000) / (t - begin)),
                p95: frames.sort((a, b) => a - b)[Math.floor(frames.length * 0.95)],
              })
            }
          }
          requestAnimationFrame(frame)
        }),
    )
    if (move)
      for (const x of [1439, 1, 1439, 1]) {
        await p.mouse.move(x, 420)
        await p.waitForTimeout(690)
      }
    const frames = await timing,
      after = await proc(),
      elapsed = (performance.now() - start) / 1000
    meter.kill()
    const avg = (i) => Math.round(readings.reduce((a, r) => a + r[i], 0) / readings.length)
    console.log('system GPU % / MiB', avg(0), avg(1))
    const cpu = {}
    for (const q of Object.values(after))
      if (before[q.id])
        cpu[q.type] =
          (cpu[q.type] || 0) + Math.round(((q.cpuTime - before[q.id].cpuTime) * 100) / elapsed)
    const heap = (await session.send('Runtime.getHeapUsage')).usedSize
    console.log(label, frames, cpu, Math.round(heap / 2 ** 20), 'MiB JS')
  }
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  await p.goto(process.env.GAME_URL || 'http://localhost:5173')
  await click('New Game')
  await p
    .getByRole('button', { name: /Empty slot/ })
    .first()
    .click()
  await p.getByLabel('Operator name').fill('QA')
  await click('Start shift')
  await click('Skip intro')
  const room = p.getByRole('button', { name: 'Use computer', exact: true })
  if (!flat) {
    await room.waitFor()
    await p.getByText('Preparing desk…').waitFor({ state: 'hidden' })
    await p.waitForTimeout(700)
    await click('Use computer')
  }
  await click('Power on')
  await click('Skip tutorial')
  await p.getByText('Linux Online').waitFor({ timeout: 45000 })
  await click('Terminal')
  const times = []
  for (let i = 0; i < 5; i++) {
    const t = performance.now()
    await p.keyboard.type('echo $((400+' + i + '))-bench')
    await p.keyboard.press('Enter')
    await p
      .locator('.xterm-rows')
      .getByText(400 + i + '-bench')
      .first()
      .waitFor()
    times.push(Math.round(performance.now() - t))
  }
  console.log('echo ms', times)
  await p.waitForTimeout(1300)
  await sample('computer')
  if (await p.getByRole('button', { name: 'Return to room' }).isVisible()) {
    await click('Return to room')
    await p.waitForTimeout(1200)
    await sample('room idle')
    await sample('pan', true)
  }
} finally {
  await browser.close()
}

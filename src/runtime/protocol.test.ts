import { expect, it, vi } from 'vitest'
import { Channel } from './protocol'
function receive(channel: Channel, lines: string) {
  for (const c of lines) channel.receive(c.charCodeAt(0))
}
it('filters duplicate, malformed, oversized, and stale frames', async () => {
  const send = vi.fn()
  const c = new Channel(send)
  const boot = c.request()
  receive(c, '1 0 ok\n1 0 ready\n')
  await boot
  const first = c.request('setup C01')
  expect(send).toHaveBeenCalledWith('1 1 setup C01\n')
  receive(c, '1 1 ok\n')
  await first
  const second = c.request('validate C01')
  receive(c, '1 1 ok\n2 2 ok\n1 2 ready\n1 2 garbage\n1 2 ok' + ' '.repeat(200) + '\n1 2 missing\n')
  expect(await second).toBe('missing')
})
it('rejects timeout and concurrent requests', async () => {
  const c = new Channel(() => {})
  const request = c.request('setup C02', 5)
  await expect(c.request('setup C03')).rejects.toThrow('Busy')
  await expect(request).rejects.toThrow('unavailable')
})

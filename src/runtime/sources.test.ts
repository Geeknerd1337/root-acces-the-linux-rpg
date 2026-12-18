import { expect, it, vi } from 'vitest'
import { Channel } from './protocol'
import { capture, restore } from './sources'

function feed(channel: Channel, text: string) {
  for (const char of text + '\n') channel.receive(char.charCodeAt(0))
}
const file = {
  data: 'YWJj',
  size: 3,
  hash: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
}

it('accepts source data only for the right request and validates the digest', async () => {
  const ch = new Channel(() => {})
  const read = capture(ch, 'C04')
  const frame = 'source ' + file.hash + ' ' + file.data
  feed(ch, '1 1 ok')
  feed(ch, '1 1 source ' + file.hash + ' ' + 'a'.repeat(22000))
  feed(ch, '1 2 ' + frame)
  feed(ch, '1 1 ' + frame)
  expect(await read).toEqual(file)
  const again = capture(ch, 'C04')
  feed(ch, '1 2 source ' + file.hash + ' YWJk')
  expect(await again).toBe('corrupt')
  const check = ch.request('validate C04')
  feed(ch, '1 3 ' + frame)
  feed(ch, '1 3 missing')
  expect(await check).toBe('missing')
})

it('does not send invalid data or install after a closed upload', async () => {
  const send = vi.fn()
  const ch = new Channel(send)
  expect(await restore(ch, 'C04', { ...file, data: 'YWJj\n' }, false)).toBe('corrupt')
  expect(send).not.toHaveBeenCalled()
  const pending = restore(ch, 'C04', file, false)
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1))
  feed(ch, '1 1 received')
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2))
  ch.close()
  await expect(pending).rejects.toThrow('unavailable')
  expect(send.mock.calls.flat()).toEqual(['1 1 begin C04\n', '1 2 chunk C04 YWJj\n'])
})

import { expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { decodeBackup } from './backups'
import { verifySource } from '@/runtime/sources'

function source(data: Buffer) {
  return {
    version: 1,
    id: 'C07',
    savedAt: 1000,
    data: data.toString('base64'),
    size: data.length,
    hash: createHash('sha256').update(data).digest('hex'),
  }
}

it('preserves exact source bytes and rejects incompatible or damaged slots', async () => {
  const file = source(Buffer.from('\ufeff// héllo\r\n/* $() */'))
  expect(await decodeBackup('C07', file)).toEqual(file)
  for (const bad of [
    null,
    {},
    { ...file, id: 'C04' },
    { ...file, savedAt: -1 },
    { ...file, size: 1 },
    { ...file, version: 2 },
    { ...file, hash: '0'.repeat(64) },
    { ...file, data: file.data + '\n' },
    { ...file, data: '!bad!' },
    { ...file, data: [] },
  ]) {
    expect(await decodeBackup('C07', bad)).toBe('damaged')
  }
})
it('bounds the decoded payload and excludes binary data', async () => {
  for (const bytes of [
    Buffer.alloc(0),
    Buffer.from([255]),
    Buffer.from([1, 0, 3]),
    Buffer.alloc(16385, 97),
  ]) {
    expect(await decodeBackup('C07', source(bytes))).toBe('damaged')
  }
  const file = source(Buffer.alloc(16384, 97))
  expect(await verifySource(file.data, file.hash)).toMatchObject({ size: 16384 })
})

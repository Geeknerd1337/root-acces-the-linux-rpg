import { test, expect } from 'vitest'
import { readSlot } from './slots'
import { sourceKey } from './backups'
import { initial } from '@/game/profile'

const valid = { position: 1, id: crypto.randomUUID(), name: 'Echo', updated: 0, profile: initial() }
test('slot metadata is checked before loading and source keys belong to operators', () => {
  expect(readSlot(undefined, 1)).toBeUndefined()
  expect(readSlot(valid, 1)).toEqual(valid)
  expect(readSlot(valid, 2)).toBe('damaged')
  expect(readSlot({ ...valid, id: '' }, 1)).toBe('damaged')
  expect(sourceKey(valid.id, 'C07')).not.toBe(sourceKey(crypto.randomUUID(), 'C07'))
})
test('only known legacy fields receive defaults, incomplete profiles stay untouched', () => {
  const profile: Record<string, unknown> = { ...initial(), notes: 'saved notes' }
  for (const key of ['stage', 'delivery', 'dismissed', 'sound', 'bookmarks']) delete profile[key]
  expect(readSlot({ ...valid, profile }, 1)).toMatchObject({
    profile: { stage: 'ready', notes: 'saved notes', delivery: 0 },
  })
  delete profile.cash
  expect(readSlot({ ...valid, profile }, 1)).toBe('damaged')
  expect(profile).not.toHaveProperty('cash')
})

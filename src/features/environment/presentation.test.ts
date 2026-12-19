import { describe, it, expect } from 'vitest'
import { navigate, type Presentation } from './presentation'
import { decode } from '@/storage/profile'
import { initial } from '@/game/profile'
describe('seated workstation', () => {
  const seat: Presentation = { target: 'room', moving: false }
  it('locks input while leaning and always permits fallback', () => {
    for (const action of ['manual', 'computer', 'delivery', 'tower'] as const) {
      const moving = navigate(seat, action)
      expect(navigate(moving, 'room')).toBe(moving)
      expect(navigate(moving, 'fallback')).toEqual({ target: 'computer', moving: false })
      const settled = navigate(moving, 'settle')
      expect(navigate(settled, 'manual')).toBe(settled)
      expect(navigate(navigate(settled, 'room'), 'settle')).toEqual(seat)
    }
  })
  it('migrates earlier slots and validates their independent desk preferences', () => {
    const old: Partial<ReturnType<typeof initial>> = initial()
    delete old.room
    const migrated = decode(old)
    migrated.room.opened = true
    expect(decode(old).room.opened).toBe(false)
    for (const invalid of [
      { lamp: 1 },
      { sensitivity: 201 },
      { shortcut: 'Escape' },
      { graphics: 'ultra' },
    ])
      expect(() => decode({ ...migrated, room: { ...migrated.room, ...invalid } })).toThrow()
  })
})

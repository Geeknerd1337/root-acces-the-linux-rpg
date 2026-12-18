import { it, expect, vi } from 'vitest'
import { session } from './session'
import { initial } from './profile'
import type { GuestRuntime } from '@/runtime/GuestRuntime'

import type { Library, Backup } from './backups'
function harness(library?: Library) {
  const guest: GuestRuntime = {
    exercise: vi.fn(),
    boot: vi.fn().mockResolvedValue(undefined),
    dispose: vi.fn(),
    capture: vi.fn(),
    restore: vi.fn(),
    run: vi.fn().mockResolvedValue('ok'),
    input: vi.fn(),
    resize: vi.fn(),
    onOutput: vi.fn(),
  }
  const save = vi.fn().mockResolvedValue(undefined)
  const game = session(guest, initial(), save, '', library)
  return { game, guest, run: vi.mocked(guest.run), save, state: game.store.getState }
}
it('recovers from failed setup or reset with a clean reboot', async () => {
  const { game, run, state } = harness()
  await game.reboot()
  for (const reset of [false, true]) {
    if (reset) await game.run('setup')
    run.mockRejectedValueOnce(Error())
    await game.run('setup')
    expect(state().phase).toBe('recovery')
    await game.reboot()
    expect(state()).toMatchObject({ phase: 'offered', status: 'Online' })
  }
})
it('ignores duplicate submits and cancels payout after reboot', async () => {
  const { game, run, state } = harness()
  await game.reboot()
  await game.run('setup')
  let complete!: () => void
  run.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        complete = () => resolve('ok')
      }),
  )
  const check = game.run('validate')
  await game.run('validate')
  expect(run).toHaveBeenCalledTimes(2)
  await game.reboot()
  complete()
  await check
  expect(state().profile.cash).toBe(100)
})
it('free retries and hints, single profile write on success', async () => {
  const { game, run, save, state } = harness()
  await game.reboot()
  await game.run('setup')
  game.hint()
  run.mockResolvedValueOnce('missing')
  await game.run('validate')
  expect(state()).toMatchObject({ phase: 'needs work', profile: { cash: 100 } })
  save.mockClear()
  await game.run('validate')
  await game.run('validate')
  expect(save).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ cash: 140, done: ['C01'], reputation: 1 }),
  )
})

const backup: Backup = {
  version: 1,
  id: 'C04',
  savedAt: 10,
  hash: 'a'.repeat(64),
  data: 'YWJj',
  size: 3,
}

it('keeps the prior slot after a failed storage transaction and ignores duplicate saves', async () => {
  const library: Library = {
    files: { C04: backup },
    write: vi.fn().mockRejectedValue(Error('quota')),
    remove: vi.fn(),
  }
  const { game, guest, state, save } = harness(library)
  vi.mocked(guest.restore).mockResolvedValue('stored')
  vi.mocked(guest.capture).mockResolvedValue({ ...backup, size: 4 })
  await game.reboot()
  const saving = game.transfer('C04', 'save')
  await game.transfer('C04', 'save')
  await saving
  expect(library.write).toHaveBeenCalledTimes(1)
  expect(state().backups.C04).toEqual(backup)
  expect(state().transferMessage).toContain('storage')
  expect(save).not.toHaveBeenCalled()
  expect(state().profile).toEqual(initial())
})
it('isolates a damaged slot and keeps files on failed full reset', async () => {
  const { game, guest, state, save } = harness({
    files: { C04: backup, C07: 'damaged' },
    write: vi.fn(),
    remove: vi.fn(),
  })
  vi.mocked(guest.restore).mockResolvedValue('stored')
  await game.reboot()
  expect(guest.restore).toHaveBeenCalledExactlyOnceWith('C04', backup, true)
  expect(state().status).toBe('Online')
  expect(state().message).toContain('C07')
  save.mockRejectedValueOnce(Error('storage'))
  await game.reboot(true)
  expect(state().backups.C04).toEqual(backup)
  expect(state().phase).toBe('recovery')
  await game.reboot(true)
  expect(state().backups).toEqual({})
  expect(guest.restore).toHaveBeenCalledTimes(1)
})

import { it, expect, vi } from 'vitest'
import { session } from './session'
import { initial } from './profile'
import type { GuestRuntime } from '@/runtime/GuestRuntime'

function harness() {
  const guest: GuestRuntime = {
    boot: vi.fn().mockResolvedValue(undefined),
    dispose: vi.fn(),
    run: vi.fn().mockResolvedValue('ok'),
    input: vi.fn(),
    resize: vi.fn(),
    onOutput: vi.fn(),
  }
  const save = vi.fn().mockResolvedValue(undefined)
  const game = session(guest, initial(), save)
  return { game, run: vi.mocked(guest.run), save, state: game.store.getState }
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

import { grade } from './archivist'
import { createStore } from 'zustand/vanilla'
import { contracts } from '@/content/contracts'
import type { GuestRuntime, ContractId } from '@/runtime/GuestRuntime'
import type { Result } from '@/runtime/protocol'
import { initial, pay, buy, type Profile } from './profile'
type Phase =
  'offered' | 'setting up' | 'active' | 'validating' | 'needs work' | 'completed' | 'recovery'
interface Session {
  profile: Profile
  selected: ContractId
  phase: Phase
  status: 'Booting' | 'Online' | 'Offline'
  message: string
  warning: string
}
const failure: Record<Exclude<Result, 'ok'>, string> = {
  archivebuild: 'Build failed. Read /work/archive/build.log and check the signature in SPEC.',
  backup:
    'Backup failed. Create an independent file with every byte from offset zero, even for empty input. Keep the source intact.',
  offset: 'Keep the borrowed descriptor open and preserve its original offset on every return.',
  leak: 'Descriptor count changed. Close the output on success and failure.',
  privacy: 'The backup must have mode 0600, even with a permissive umask.',
  collision: 'Refuse existing paths, including links. Leave the entry and its target untouched.',
  cleanup:
    'On read, write or close errors, return nonzero and remove only the incomplete file you created.',
  ledgerbuild: 'Build failed. Read /work/ledger/build.log for compiler diagnostics.',
  records:
    'Keep the stream open and append each transaction in order with one newline. Return zero on success.',
  buffered: 'A transaction disappeared after SIGKILL. Drain the stream before reporting success.',
  unreported:
    'The writer reported success on /dev/full. Check the result of flushing as well as printing.',
  logger: 'The original dispatchd is gone. Reset this job and keep the service alive.',
  volume: 'The original 4 MiB spool mount changed. Restore it or reset the job.',
  space: 'Too little free space. Compare df -k /work/spool with du -k /work/spool.',
  stalled: 'The logger did not write a fresh ticket. Check its process state and open log.',
  compile: 'Build failed. Run cat /work/build.log for compiler diagnostics.',
  empty: 'Empty input should succeed and truncate an existing destination to zero bytes.',
  binary: 'Binary copy failed. Use the count from read, including bytes after a zero.',
  large: 'The large file differs. Read until EOF, even after a short block. Keep the input intact.',
  ioerror: 'Return nonzero when opening, reading or writing fails. Test with /dev/full as output.',
  partial: 'Short I/O failed. Keep reading until EOF and retry each unwritten suffix.',
  aborted: 'The program stopped unexpectedly or took too long. Check for crashes or endless loops.',
  descriptors: 'Use open, read, write and close. Close both file descriptors before returning.',
  missing: 'The required file is missing. Check the full path.',
  contents: 'Check the exact contents, including the final newline.',
  settings: 'Check port, depot and retry. Each must appear exactly once with the requested value.',
  denied: 'The dispatch account still cannot read the file.',
  exposed: 'The visitor account can read this file. Restrict access.',
}
export function session(
  guest: GuestRuntime,
  profile: Profile,
  save: (p: Profile) => Promise<void>,
  warning = '',
) {
  const store = createStore<Session>(() => ({
    profile,
    selected: contracts[profile.done.length]?.id ?? contracts[contracts.length - 1].id,
    phase: profile.done.length === contracts.length ? 'completed' : 'offered',
    status: 'Booting',
    warning,
    message: '',
  }))
  const { setState: set, getState: get } = store
  let generation = 0
  function update(next: Profile) {
    if (next === get().profile) return
    set({ profile: next })
    void save(next).catch(() =>
      set({ warning: 'Save unavailable. Changes are in memory only. Check browser storage.' }),
    )
  }
  async function reboot(full = false) {
    const ticket = ++generation
    const previous = get().profile
    const interrupted = !full && previous.active !== null
    const p = full ? initial() : interrupted ? { ...previous, active: null } : previous
    update(p)
    set({
      status: 'Booting',
      message: interrupted ? 'Guest files were cleared. Accept again for a fresh copy.' : '',
      selected: contracts[p.done.length]?.id ?? contracts[contracts.length - 1].id,
      phase: p.done.length === contracts.length ? 'completed' : 'offered',
    })
    try {
      await guest.boot()
      if (ticket === generation) set({ status: 'Online' })
    } catch {
      if (ticket === generation) {
        guest.dispose()
        set({
          status: 'Offline',
          message: 'Boot failed. Check npm run assets and reboot in Settings.',
        })
      }
    }
  }
  async function run(action: 'setup' | 'validate') {
    const { selected, phase, status } = get()
    if (status !== 'Online' || selected !== contracts[get().profile.done.length]?.id) return
    const active = phase === 'active' || phase === 'needs work'
    if (!active && !(action === 'setup' && phase === 'offered')) return
    const ticket = generation
    set({ phase: action === 'setup' ? 'setting up' : 'validating', message: '' })
    try {
      const result = await guest.run(action, selected)
      if (ticket !== generation) return
      if (action === 'setup') {
        if (result !== 'ok') throw Error()
        update({ ...get().profile, active: selected })
        set({ phase: 'active' })
      } else if (result !== 'ok') set({ phase: 'needs work', message: failure[result] })
      else {
        update(pay(get().profile, selected))
        set({ phase: 'completed', message: 'Payment received' })
      }
    } catch {
      if (ticket === generation) {
        guest.dispose()
        set({
          status: 'Offline',
          phase: 'recovery',
          message: 'Guest check failed. Reboot in Settings to restore the connection.',
        })
      }
    }
  }
  return {
    store,
    reboot,
    run,
    select(id: ContractId) {
      const { profile: p, phase } = get()
      if (
        p.active ||
        phase === 'setting up' ||
        phase === 'recovery' ||
        (!p.done.includes(id) && contracts[p.done.length]?.id !== id)
      )
        return
      set({ selected: id, phase: p.done.includes(id) ? 'completed' : 'offered', message: '' })
    },
    hint() {
      const { profile: p, selected: id } = get()
      update({ ...p, hints: { ...p.hints, [id]: Math.min(4, p.hints[id] + 1) } })
    },
    buy: () => update(buy(get().profile)),
    patch: (preferences: Partial<Pick<Profile, 'font' | 'dusk' | 'notes'>>) =>
      update({ ...get().profile, ...preferences }),
    answerArchive(input: string) {
      const p = get().profile
      const result = grade(p.archivist, input)
      if (result) update({ ...p, archivist: result.next })
      return result
    },
    answer(correct: boolean) {
      const p = get().profile
      if (!p.understood) update({ ...p, understood: correct, attempts: p.attempts + 1 })
    },
  }
}
export type Game = ReturnType<typeof session>

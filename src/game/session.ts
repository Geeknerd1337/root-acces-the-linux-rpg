import { sourceIds, type SourceId } from '@/runtime/sources'
import { sourceErrors, type Backup, type Backups, type Library } from './backups'
import { advance, learn, type Lesson } from './orientation'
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
  status: 'Off' | 'Booting' | 'Online' | 'Offline'
  saving: boolean
  events: string[]
  message: string
  warning: string
  backups: Backups
  transferring: boolean
  transferMessage: string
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
  save: (p: Profile, fullReset?: boolean) => Promise<void>,
  warning = '',
  library?: Library,
) {
  const store = createStore<Session>(() => ({
    profile,
    selected: contracts[profile.done.length]?.id ?? contracts[contracts.length - 1].id,
    phase: profile.done.length === contracts.length ? 'completed' : 'offered',
    status: profile.stage === 'power' || profile.stage === 'intro' ? 'Off' : 'Booting',
    saving: false,
    events: [],
    warning,
    backups: library?.files ?? {},
    transferring: false,
    transferMessage: '',
    message: '',
  }))
  const { setState: set, getState: get } = store
  let generation = 0
  let saving = 0
  const log = (line: string) => set({ events: [line, ...get().events].slice(0, 24) })
  function update(next: Profile) {
    if (next === get().profile) return
    const revision = ++saving
    set({ profile: next, saving: true })
    void save(next)
      .catch(() =>
        set({ warning: 'Save unavailable. Changes are in memory only. Check browser storage.' }),
      )
      .finally(() => {
        if (saving === revision) set({ saving: false })
      })
  }
  async function reboot(full = false) {
    if (get().transferring) return
    const ticket = ++generation
    const previous = get().profile
    set({ events: ['ATLAS power on'] })
    const interrupted = !full && previous.active !== null
    const p = full ? initial() : interrupted ? { ...previous, active: null } : previous
    if (!full) update(p)
    set({
      status: 'Booting',
      transferMessage: '',
      message: interrupted ? 'Guest files were cleared. Accept again to load the job.' : '',
      selected: contracts[p.done.length]?.id ?? contracts[contracts.length - 1].id,
      phase: p.done.length === contracts.length ? 'completed' : 'offered',
    })
    if (full) {
      try {
        await save(p, true)
      } catch {
        guest.dispose()
        set({
          status: 'Offline',
          phase: 'recovery',
          message:
            'Reset could not be saved. Your existing profile and backups were kept. Reboot Linux.',
        })
        return
      }
      if (ticket !== generation) return
      set({ profile: p, backups: {} })
    }
    let recovering: SourceId | undefined
    try {
      await guest.boot()
      if (ticket !== generation) return
      const failed: SourceId[] = []
      let restored = 0
      for (const id of sourceIds) {
        const file = get().backups[id]
        if (!file) continue
        recovering = id
        if (file === 'damaged' || (await guest.restore(id, file, true)) !== 'stored')
          failed.push(id)
        else restored++
        if (ticket !== generation) return
      }
      const transferMessage = failed.length
        ? 'Could not restore ' + failed.join(', ') + '. Check Backups.'
        : restored
          ? 'Restored ' + restored + (restored === 1 ? ' source file.' : ' source files.')
          : ''
      log('Linux ready · ttyS1')
      if (transferMessage) log(transferMessage)
      set({
        status: 'Online',
        transferMessage,
        message: transferMessage
          ? [interrupted ? 'Accept again to load the job.' : '', transferMessage]
              .filter(Boolean)
              .join(' ')
          : get().message,
      })
    } catch {
      if (ticket === generation) {
        guest.dispose()
        set({
          status: 'Offline',
          message: recovering
            ? 'Source recovery stalled on ' +
              recovering +
              '. Reboot in Settings. If it repeats, check Backups.'
            : 'Boot failed. Check npm run assets and reboot in Settings.',
        })
      }
    }
  }
  async function run(action: 'setup' | 'validate') {
    const { selected, phase, status } = get()
    if (
      get().transferring ||
      status !== 'Online' ||
      selected !== contracts[get().profile.done.length]?.id
    )
      return
    if (get().profile.delivery !== 0) return
    const active = phase === 'active' || phase === 'needs work'
    if (!active && !(action === 'setup' && phase === 'offered')) return
    const ticket = generation
    set({ phase: action === 'setup' ? 'setting up' : 'validating', message: '' })
    try {
      const result = await guest.run(action, selected, action === 'setup' && active)
      if (ticket !== generation) return
      if (action === 'setup') {
        if (result !== 'ok') throw Error()
        update({ ...get().profile, active: selected })
        set({ phase: 'active' })
        log(selected + (active ? ' reset' : ' accepted'))
      } else if (result !== 'ok') {
        set({ phase: 'needs work', message: failure[result] })
        log(selected + ' · ' + result)
      } else {
        update(pay(get().profile, selected))
        set({ phase: 'completed', message: 'Payment received' })
        log(selected + ' settled · $' + get().profile.cash)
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
  async function transfer(id: SourceId, action: 'save' | 'restore' | 'remove') {
    const { status, phase, backups, transferring } = get()
    if (
      !library ||
      transferring ||
      status === 'Booting' ||
      phase === 'setting up' ||
      phase === 'validating'
    )
      return
    if (action !== 'remove' && status !== 'Online') return
    const file = backups[id]
    if (action === 'restore' && (!file || file === 'damaged')) return
    set({ transferring: true, transferMessage: 'Transferring ' + id + '…' })
    let writing = action === 'remove'
    try {
      if (action === 'remove') {
        await library.remove(id)
        const next = { ...backups }
        delete next[id]
        set({ backups: next, transferMessage: id + ' backup deleted. Linux files are unchanged.' })
      } else if (action === 'save') {
        const source = await guest.capture(id)
        if (typeof source === 'string') return set({ transferMessage: sourceErrors[source] })
        const record: Backup = { ...source, id, version: 1, savedAt: Date.now() }
        writing = true
        await library.write(record)
        set({
          backups: { ...backups, [id]: record },
          transferMessage: id + ' saved in this browser.',
        })
      } else if (file && file !== 'damaged') {
        const result = await guest.restore(id, file, false)
        set({
          transferMessage: result === 'stored' ? id + ' restored in Linux.' : sourceErrors[result],
        })
      }
    } catch {
      set({
        transferMessage: writing
          ? 'Could not change browser storage. Previous backups kept. Check available space.'
          : 'Linux transfer interrupted. Check the file and reboot in Settings if needed.',
      })
    } finally {
      set({ transferring: false })
    }
  }
  return {
    store,
    canBackUp: !!library,
    stop() {
      generation++
      guest.dispose()
    },
    lesson(event: Lesson) {
      const before = get().profile
      const next = learn(before, event)
      if (before === next) return
      update(next)
      set({ message: '' })
      if (event === 'switch') void reboot()
    },
    async verifyExercise() {
      if (get().status !== 'Online' || get().profile.stage !== 'command') return
      const ticket = generation
      try {
        const result = await guest.exercise()
        if (ticket !== generation || get().profile.stage !== 'command') return
        if (result === 'ok') {
          update(learn(get().profile, 'verified'))
          set({ message: '' })
          log('Location verified')
        } else
          set({ message: 'Save /work in /work/location. Try cd /work and then the command above.' })
      } catch {
        if (ticket === generation)
          set({ message: 'No reply from Linux. Reboot in Settings or skip.' })
      }
    },
    tick(seconds = 1) {
      if (get().status !== 'Online') return
      const p = get().profile,
        next = advance(p, seconds)
      if (p !== next && next.delivery === -1) log('Incoming · ' + contracts[p.done.length].id)
      update(next)
    },
    bookmark(id: string) {
      const p = get().profile
      update({
        ...p,
        bookmarks: p.bookmarks.includes(id)
          ? p.bookmarks.filter((b) => b !== id)
          : [...p.bookmarks, id],
      })
    },
    dismiss(id: string) {
      const p = get().profile
      if (!p.dismissed.includes(id)) update({ ...p, dismissed: [...p.dismissed, id] })
    },
    transfer,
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
      if (!p.done.includes(id) && p.delivery !== 0) {
        if (p.stage !== 'ready') return
        update({ ...p, delivery: 0 })
        log(id + ' opened')
      }
      set({ selected: id, phase: p.done.includes(id) ? 'completed' : 'offered', message: '' })
    },
    hint() {
      const { profile: p, selected: id } = get()
      update({ ...p, hints: { ...p.hints, [id]: Math.min(4, p.hints[id] + 1) } })
    },
    buy() {
      const p = get().profile,
        next = buy(p)
      update(next)
      if (next !== p) log('Harbor dusk installed · −$120')
    },
    patch: (preferences: Partial<Pick<Profile, 'font' | 'dusk' | 'notes' | 'sound' | 'room'>>) =>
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

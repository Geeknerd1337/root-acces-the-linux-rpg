import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { database, mostRecent, type Slot, type Database } from '@/storage/slots'
import { initial, type Sound } from '@/game/profile'
import { session, type Game } from '@/game/session'
import { Linux } from '@/runtime/v86'
import { Menu, type Choice } from '@/features/main-menu/Menu'
import { Intro } from '@/features/onboarding/Intro'
import { Mixer } from '@/features/workstation/Mixer'
import { audio } from '@/shared/audio'
import { Desktop } from './Desktop'

const storage = database()
interface Running {
  game: Game
  guest: Linux
  name: string
}
export function App() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [active, setActive] = useState<Running>()
  const [intro, setIntro] = useState(false)
  const [busy, setBusy] = useState(true)
  const [warning, warn] = useState('')
  const [sound, adjust] = useState(initial().sound)
  async function refresh(db: Database) {
    const entries = await db.slots()
    setSlots(entries)
    const latest = mostRecent(entries)
    if (latest) adjust(latest.profile.sound)
    setBusy(false)
  }
  useEffect(() => {
    void storage
      .then(refresh)
      .catch(() =>
        warn(
          'Local storage could not open. Existing data preserved. Enable site storage and reload.',
        ),
      )
  }, [])
  useEffect(() => {
    if (!active) {
      audio.configure(sound)
      return
    }
    const sync = () => audio.configure(active.game.store.getState().profile.sound)
    sync()
    return active.game.store.subscribe(sync)
  }, [active, sound])
  async function choose({ position, action, name }: Choice) {
    const previous = slots[position - 1]
    if (busy || previous === 'damaged') return
    if (
      previous &&
      (action === 'delete' || action === 'create') &&
      !confirm(
        (action === 'delete' ? 'Delete ' : 'Overwrite ') +
          previous.name +
          ' and all their source backups? This cannot be undone.',
      )
    )
      return
    setBusy(true)
    warn('')
    try {
      const db = await storage
      if (action === 'delete') await db.remove(position, previous)
      else if (action === 'rename' && previous && name) await db.rename(previous, name)
      else {
        const operator =
          action === 'create' ? await db.create(position, name!, sound, previous) : previous
        if (!operator) return
        const { library, save } = await db.connect(operator)
        const guest = new Linux()
        const game = session(
          guest,
          operator.profile,
          save,
          library ? '' : 'Source storage unavailable. Existing backups preserved.',
          library,
        )
        setActive({ guest, game, name: operator.name })
        const stage = operator.profile.stage
        setIntro(stage === 'intro')
        if (stage !== 'intro' && stage !== 'power') void game.reboot()
        return
      }
      await refresh(db)
    } catch {
      warn('Could not update the selected slot. Check storage or close other game tabs and reload.')
    } finally {
      setBusy(false)
    }
  }
  async function leave() {
    if (
      !active ||
      !confirm('Return to title? Only backed-up Linux sources and saved progress will remain.')
    )
      return
    adjust(active.game.store.getState().profile.sound)
    active.game.stop()
    setBusy(true)
    setActive(undefined)
    try {
      await refresh(await storage)
    } catch {
      warn('Storage unavailable. Reload to refresh slots.')
    }
  }
  useEffect(() => {
    const soundOnAction = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('button,summary')) {
        audio.start()
        audio.play(e.target.closest('summary') ? 'page' : 'click')
      }
    }
    document.addEventListener('click', soundOnAction, true)
    return () => document.removeEventListener('click', soundOnAction, true)
  }, [])
  const mixer = <Mixer sound={sound} change={(next: Sound) => adjust(next)} />
  return (
    <MotionConfig reducedMotion="user">
      {!active ? (
        <Menu slots={slots} choose={choose} audio={mixer} busy={busy} warning={warning} />
      ) : intro ? (
        <Intro
          done={() => {
            active.game.lesson('finishIntro')
            setIntro(false)
          }}
        />
      ) : (
        <Desktop {...active} leave={leave} />
      )}
    </MotionConfig>
  )
}

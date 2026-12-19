import { motion } from 'motion/react'
import { equipment } from '@/shared/motion'
import { useEffect, useRef } from 'react'
import { useStore } from 'zustand'
import { X, Palette, RotateCcw } from 'lucide-react'
import type { Game } from '@/game/session'
import { Mixer } from './Mixer'
import { Backups } from './Backups'
import s from './Tools.module.css'

export function Tools({
  game,
  view,
  close,
  children,
  leave,
  preferences,
}: {
  game: Game
  view: string
  close: () => void
  children: React.ReactNode
  leave: () => void
  preferences: React.ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { profile: p, warning, transferring, status } = useStore(game.store)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  function restart(full: boolean) {
    if (
      confirm(
        full
          ? 'Erase the saved profile, source backups and all guest files?'
          : 'Reboot Linux? Unsaved files and edits will be lost. Saved sources will return.',
      )
    ) {
      close()
      void game.reboot(full)
    }
  }
  return (
    <dialog ref={dialog} className={s.tools} onCancel={close} aria-label={view}>
      <header className="bar">
        {view}
        <button className="ml-auto" aria-label="Close" onClick={close}>
          <X />
        </button>
      </header>
      <div className={s.body}>
        {view === 'Market' ? (
          <>
            <h2>
              <Palette /> Harbor dusk
            </h2>
            <p>
              Violet window frames, copper controls a new phosphor palette and a violet ATLAS case
              finish. Cosmetic only.
            </p>
            <motion.div key={String(p.dusk)} {...equipment} className={s.swatch} data-theme="dusk">
              ROOT ACCESS_ {p.dusk ? '· Installed' : ''}
            </motion.div>
            <p>Balance ${p.cash} · In-game funds</p>
            {p.owned ? (
              <button className="primary" onClick={() => game.patch({ dusk: !p.dusk })}>
                {p.dusk ? 'Use Midnight' : 'Use Harbor dusk'}
              </button>
            ) : (
              <button className="primary" disabled={p.cash < 120} onClick={() => game.buy()}>
                Buy theme · $120
              </button>
            )}
          </>
        ) : view === 'Backups' ? (
          <Backups game={game} />
        ) : view === 'Settings' ? (
          <>
            <h2>Workstation settings</h2>
            {preferences}
            <Mixer sound={p.sound} change={(sound) => game.patch({ sound })} />
            <p>
              {warning ||
                'This browser keeps your profile, notebook and source backups. Reload or reboot clears other Linux files and resets active jobs.'}
            </p>
            <p>
              Use the − and + controls under Terminal to change text size. Motion follows your
              system preference.
            </p>
            <button
              className="option"
              disabled={transferring || status === 'Booting' || status === 'Off'}
              onClick={() => restart(false)}
            >
              <RotateCcw />
              Reboot Linux
            </button>
            <button
              className="option"
              disabled={transferring || status === 'Booting' || !game.canBackUp}
              onClick={() => restart(true)}
            >
              Reset profile and Linux
            </button>
            <button className="option" disabled={transferring} onClick={leave}>
              Return to title
            </button>
          </>
        ) : (
          children
        )}
      </div>
    </dialog>
  )
}

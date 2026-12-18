import { useState } from 'react'
import { motion } from 'motion/react'
import { ChevronRight, Pencil, Trash2, UserRound, AudioLines } from 'lucide-react'
import { mostRecent, type Position, type Slot } from '@/storage/slots'
import { rank } from '@/game/orientation'
import { screenIn } from '@/shared/motion'
import { Room } from '@/shared/Room'
import { Wordmark } from './Wordmark'
import type { ReactNode } from 'react'
import s from './Menu.module.css'

export type Choice = {
  position: Position
  action: 'create' | 'delete' | 'rename' | 'load'
  name?: string
}
interface Props {
  slots: Slot[]
  choose: (choice: Choice) => void
  busy: boolean
  warning: string
  audio: ReactNode
}
export function Menu({ slots, choose, busy, warning, audio }: Props) {
  const [view, set] = useState('Home')
  const [edit, setEdit] = useState<Choice>()
  const [name, setName] = useState('')
  const last = mostRecent(slots)
  const home = view === 'Home'
  const back = () => (edit ? setEdit(undefined) : set('Home'))
  return (
    <Room>
      <main
        className={s.menu}
        onKeyDown={(e) => {
          if (e.key === 'Escape') back()
        }}
      >
        <motion.div className={s.crt} {...screenIn}>
          <span className={s.led} />
          <div className={s.brand}>
            <img src="/mark.svg" alt="" /> ATLAS COMPUTING SYSTEMS
          </div>
          <h1>
            <Wordmark />
          </h1>
          {home ? (
            <nav aria-label="Main menu">
              {last && (
                <button
                  aria-label="Continue"
                  disabled={busy}
                  onClick={() => choose({ action: 'load', position: last.position })}
                >
                  <ChevronRight />
                  Continue <small>{last.name}</small>
                </button>
              )}
              {['New Game', 'Load Game', 'Settings', 'Credits'].map((label) => (
                <button key={label} disabled={busy} onClick={() => set(label)}>
                  <ChevronRight />
                  {label}
                </button>
              ))}
            </nav>
          ) : (
            <div className={s.wait}>
              SYSTEM MENU<span> // </span>
              {view}
            </div>
          )}
          <div className={s.foot}>
            ATLAS/OS · SERIES 4000 <span>LOCAL SESSION</span>
          </div>
        </motion.div>
        {!home && (
          <motion.section className={s.window} {...screenIn} key={view}>
            <header className="bar">
              <AudioLines />
              {view.toUpperCase()}{' '}
              <button className="ml-auto" onClick={back}>
                ← Back
              </button>
            </header>
            <div className={s.body}>
              {view === 'Settings' ? (
                audio
              ) : view === 'Credits' ? (
                <>
                  <h2>ROOT ACCESS_</h2>
                  <p>Independent systems programming game · unixrpg.com</p>
                  <p>
                    ATLAS runs Linux on v86 with BusyBox, TinyCC and musl. Terminal by xterm.js.
                    Built with React, Motion and Lucide.
                  </p>
                  <p>
                    Original synthesized audio. Field manual illustrations by ATLAS Technical
                    Publications.
                  </p>
                </>
              ) : edit ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (name.trim()) {
                      choose({ ...edit, name })
                      setEdit(undefined)
                    }
                  }}
                >
                  <h2>{edit.action === 'create' ? 'Register operator' : 'Rename operator'}</h2>
                  <label>
                    Operator name
                    <input
                      autoFocus
                      required
                      maxLength={24}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <button className="primary" disabled={busy || !name.trim()}>
                    {edit.action === 'create' ? 'Start shift' : 'Save name'}
                  </button>
                </form>
              ) : (
                <>
                  <h2>Select operator</h2>
                  {slots.map((slot, i) => {
                    const position = (i + 1) as Position
                    function begin(action: 'create' | 'rename') {
                      setName(action === 'rename' && slot && slot !== 'damaged' ? slot.name : '')
                      setEdit({ position, action })
                    }
                    return (
                      <div key={i} className={s.slot}>
                        <button
                          disabled={busy || slot === 'damaged'}
                          onClick={() =>
                            slot && view !== 'New Game'
                              ? choose({ action: 'load', position })
                              : begin('create')
                          }
                        >
                          <UserRound />
                          <span>
                            <small>
                              0{position} /{' '}
                              {slot && slot !== 'damaged' ? rank(slot.profile.reputation) : 'LOCAL'}
                            </small>
                            {slot && slot !== 'damaged' ? (
                              <>
                                <strong>{slot.name}</strong>
                                <span>
                                  ${slot.profile.cash} · {slot.profile.reputation} REP ·{' '}
                                  {slot.profile.done.length}/7 complete
                                </span>
                                <small>
                                  {new Date(slot.updated).toLocaleString()} ·{' '}
                                  {slot.profile.dusk ? 'Harbor dusk' : 'Midnight'}
                                </small>
                              </>
                            ) : (
                              <strong>{slot ? 'Unreadable · data preserved' : 'Empty slot'}</strong>
                            )}
                          </span>
                        </button>
                        {slot && slot !== 'damaged' && (
                          <>
                            <button
                              disabled={busy}
                              aria-label={'Rename ' + slot.name}
                              onClick={() => begin('rename')}
                            >
                              <Pencil />
                            </button>
                            <button
                              disabled={busy}
                              aria-label={'Delete ' + slot.name}
                              onClick={() => choose({ position, action: 'delete' })}
                            >
                              <Trash2 />
                            </button>
                          </>
                        )}
                      </div>
                    )
                  })}
                  <p className="mono">
                    {view === 'New Game'
                      ? 'Choose an empty slot or confirm replacement.'
                      : 'Saved on this device. An empty slot starts a new game.'}
                  </p>
                </>
              )}
            </div>
          </motion.section>
        )}
        {warning && <p role="alert">{warning}</p>}
      </main>
    </Room>
  )
}

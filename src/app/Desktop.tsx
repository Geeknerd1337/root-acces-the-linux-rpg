import { useState, useRef } from 'react'
import { useStore } from 'zustand'
import { motion } from 'motion/react'
import {
  BookOpen,
  FileText,
  Settings,
  Star,
  Store,
  GraduationCap,
  Wallet,
  HardDrive,
  SquareTerminal,
  Inbox as Mail,
  CalendarDays,
} from 'lucide-react'
import { appear } from '@/shared/motion'
import { Inbox } from '@/features/mailbox/Inbox'
import { TerminalPanel } from '@/features/terminal/TerminalPanel'
import { Handbook } from '@/features/handbook/Handbook'
import { Brief } from '@/features/contracts/Brief'
import { Tools } from '@/features/workstation/Tools'
import { Assessment } from '@/features/assessment/Assessment'
import type { Game } from '@/game/session'
import type { GuestRuntime } from '@/runtime/GuestRuntime'
import s from './Desktop.module.css'

export function Desktop({ game, guest }: { game: Game; guest: GuestRuntime }) {
  const { profile: p, status, selected, warning } = useStore(game.store)
  const [book, setBook] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)
  const terminal = useRef<{ focus: () => void }>(null)
  const [tool, setTool] = useState('')
  const tabs = (
    <>
      <button aria-pressed={book === null} onClick={() => setBook(null)}>
        <FileText />
        Contract
      </button>
      <button aria-pressed={book !== null} onClick={() => setBook('')}>
        <BookOpen />
        Handbook
      </button>
    </>
  )
  return (
    <div className={s.desktop} data-theme={p.dusk ? 'dusk' : 'olive'}>
      <header className={s.status}>
        <h1>
          <img src="/mark.svg" alt="" />
          ROOT ACCESS<span>_</span>
        </h1>
        <span>
          <CalendarDays />
          Day 01
        </span>
        <span>Job {selected}</span>
        <span className="ml-auto">
          <Wallet />
          <b>${p.cash}</b>
        </span>
        <span>
          <Star />
          {p.reputation} REP
        </span>
        <span>
          <i className={status === 'Online' ? s.online : ''} />
          Linux {status}
        </span>
      </header>
      {warning && <p role="alert">{warning}</p>}
      <main className={hidden ? s.focus : ''}>
        {!hidden && <Inbox game={game} open={() => setBook(null)} />}
        <TerminalPanel
          ref={terminal}
          guest={guest}
          status={status}
          font={p.font}
          change={(font) => game.patch({ font })}
        />
        <section className={s.side}>
          <div className={s.tabs}>{tabs}</div>
          <motion.div className={s.paper} key={selected + (book ?? 'brief')} {...appear}>
            {book === null ? (
              <Brief game={game} read={setBook} assess={() => setTool('Archivist assessment')} />
            ) : (
              <Handbook entry={book} notes={p.notes} save={(notes) => game.patch({ notes })} />
            )}
          </motion.div>
        </section>
      </main>
      <nav className={s.dock} aria-label="Applications">
        <button aria-pressed={!hidden} onClick={() => setHidden(!hidden)}>
          <Mail />
          Inbox
        </button>
        <button onClick={() => terminal.current?.focus()}>
          <SquareTerminal />
          Terminal
        </button>
        <button aria-pressed={book !== null} onClick={() => setBook(book === null ? '' : null)}>
          <BookOpen />
          Handbook
        </button>
        <button onClick={() => setTool('Market')}>
          <Store />
          Market
        </button>
        <button onClick={() => setTool('Assessment')}>
          <GraduationCap />
          Assessment
        </button>
        <button onClick={() => setTool('Backups')}>
          <HardDrive />
          Backups
        </button>
        <button onClick={() => setTool('Settings')}>
          <Settings />
          Settings
        </button>
        <span className="ml-auto flex items-center gap-2 mono">Back up before reload</span>
      </nav>
      {tool && (
        <Tools game={game} view={tool} close={() => setTool('')}>
          <Assessment game={game} startArchive={tool === 'Archivist assessment'} />
        </Tools>
      )}
    </div>
  )
}

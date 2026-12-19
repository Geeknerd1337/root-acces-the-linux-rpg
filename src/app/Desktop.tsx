import { useState, useRef } from 'react'
import { useStore } from 'zustand'
import { motion } from 'motion/react'
import {
  BookOpen,
  PanelRightClose,
  PanelRightOpen,
  Settings,
  Star,
  Store,
  GraduationCap,
  Wallet,
  HardDrive,
  SquareTerminal,
  Mail,
  CalendarDays,
  Activity,
  Network,
  X,
} from 'lucide-react'
import { drawerSlide, drawerTiming, transmission, notify, screenIn } from '@/shared/motion'
import { Room } from '@/shared/Room'
import { audio } from '@/shared/audio'
import { Inbox } from '@/features/mailbox/Inbox'
import { TerminalPanel } from '@/features/terminal/TerminalPanel'
import { Handbook } from '@/features/handbook/Handbook'
import { Brief } from '@/features/contracts/Brief'
import { Tools } from '@/features/workstation/Tools'
import { Assessment } from '@/features/assessment/Assessment'
import { Career } from '@/features/assessment/Career'
import { Guide } from '@/features/onboarding/Guide'
import { Settlement, Counter, Receipt } from '@/features/rewards/Settlement'
import { contracts } from '@/content/contracts'
import type { Game } from '@/game/session'
import type { GuestRuntime } from '@/runtime/GuestRuntime'
import { useWorkstation } from './useWorkstation'
import s from './Desktop.module.css'

export function Desktop({
  game,
  guest,
  name,
  leave,
}: {
  game: Game
  guest: GuestRuntime
  name: string
  leave: () => void
}) {
  const { profile: p, status, selected, warning, saving, events, phase } = useStore(game.store)
  const terminal = useRef<{ focus: () => void }>(null)
  const [tool, setTool] = useState('')
  const [index, setIndex] = useState(0)
  const [pane, panel] = useState(p.delivery ? 'Inbox' : 'Contract')
  const [collapsed, setCollapsed] = useState(false)
  const [entry, setBook] = useState<string>()
  const reading = entry !== undefined
  const { paid, setPaid, mail, setMail } = useWorkstation(game, !!tool)
  const job = contracts[p.done.length]
  const guiding = p.stage !== 'ready'
  const closed = !guiding && collapsed
  const unread = p.delivery === -1 && !!job
  const hiddenJob = !!job && selected === job.id && p.delivery !== 0
  const current = guiding ? 'Guide' : pane === 'Contract' && hiddenJob ? 'Inbox' : pane
  function putAway() {
    setBook(undefined)
  }
  function manual(id = '') {
    game.lesson('manual')
    setBook(id || (p.stage === 'manual' || p.stage === 'reference' ? 'contents' : 'cover'))
    audio.play('page')
  }
  function focus() {
    terminal.current?.focus()
    if (status === 'Online' && p.stage === 'focus') game.lesson('focus')
    if (p.stage === 'return') {
      game.lesson('focus')
      panel('Inbox')
    }
  }
  function receipt(i: number) {
    setIndex(i)
    setTool('Transaction')
    setPaid(undefined)
  }
  function inbox() {
    setCollapsed(false)
    putAway()
    panel('Inbox')
    setMail(false)
  }
  function openJob() {
    setCollapsed(false)
    putAway()
    if (job && unread) game.select(job.id)
    panel('Contract')
  }
  const dock = [
    { label: 'Inbox', icon: Mail, visible: !guiding, on: inbox },
    { label: 'Terminal', icon: SquareTerminal, visible: status !== 'Off', on: focus },
    {
      label: 'Handbook',
      icon: BookOpen,
      visible: true,
      on: () => (reading ? putAway() : manual()),
    },
    { label: 'Market', icon: Store, visible: !guiding },
    { label: 'Career', icon: Network, visible: !guiding },
    { label: 'Assessment', icon: GraduationCap, visible: !guiding },
    { label: 'Backups', icon: HardDrive, visible: !guiding },
    { label: 'Settings', icon: Settings, visible: true },
  ]
  return (
    <Room dusk={p.dusk}>
      <motion.div className={s.desktop} {...screenIn}>
        <header className={s.status} data-paid={paid !== undefined}>
          <h1>
            <img src="/mark.svg" alt="" />
            ROOT ACCESS_
          </h1>
          <small className="mono">ATLAS/OS</small>
          <span className="ml-auto">
            <CalendarDays />
            Day 01 <small>// 17 DEC 1999</small>
          </span>
          <button aria-label="Wallet" onClick={() => setTool('Wallet')}>
            <Wallet />
            <b>
              $<Counter value={p.cash} />
            </b>
          </button>
          <span>
            <Star />
            <span>
              <Counter value={p.reputation} /> REP
            </span>
          </span>
          <span className={status === 'Online' ? s.online : status === 'Offline' ? s.offline : ''}>
            <i />
            Linux {status}
          </span>
        </header>
        {warning && (
          <p role="alert" className={s.warn}>
            {warning}
          </p>
        )}
        <nav className={s.dock} aria-label="Applications">
          {dock.map(
            ({ label, icon: Icon, visible, on }) =>
              visible && (
                <button
                  key={label}
                  aria-label={label}
                  aria-pressed={
                    label === 'Handbook'
                      ? reading
                      : (!reading && !closed && current === label) || tool === label
                  }
                  data-new={label === 'Inbox' && unread}
                  onClick={on ?? (() => setTool(label))}
                >
                  <Icon />
                  {label === 'Inbox' ? (unread ? 'Mail (1)' : 'Mail') : label}
                </button>
              ),
          )}
        </nav>
        <main>
          <TerminalPanel
            wide={closed && !reading}
            ref={terminal}
            guest={guest}
            status={status}
            font={p.font}
            dusk={p.dusk}
            power={() => game.lesson('switch')}
            onFocus={() => {
              if (status === 'Online') {
                game.lesson('focus')
                if (p.stage === 'return') panel('Inbox')
              }
            }}
            change={(font) => game.patch({ font })}
          />
          <div className={s.drawer} data-closed={closed}>
            {!guiding && (
              <button
                className={s.toggle}
                type="button"
                aria-expanded={!closed}
                aria-controls="dispatch-pane"
                aria-label={closed ? 'Show contract pane' : 'Hide contract pane'}
                title={closed ? 'Show contract pane' : 'Hide contract pane'}
                data-new={unread}
                onClick={() => setCollapsed(!closed)}
              >
                {closed ? (
                  <>
                    <PanelRightOpen size={18} />
                    {unread ? 'Mail [1]' : current === 'Inbox' ? 'Mail' : 'Contract'}
                  </>
                ) : (
                  <PanelRightClose size={18} />
                )}
              </button>
            )}
            <section
              id="dispatch-pane"
              aria-label="Dispatch"
              aria-hidden={closed}
              inert={closed}
              className="h-full"
            >
              <motion.div
                initial={false}
                variants={drawerSlide}
                animate={closed ? 'closed' : 'open'}
                transition={drawerTiming}
                className={s.side}
                data-amber={current === 'Contract' || (unread && current === 'Inbox')}
              >
                <div className={s.tabs} data-guiding={guiding}>
                  {guiding ? (
                    <button
                      aria-pressed={!reading && current === 'Guide'}
                      onClick={() => {
                        putAway()
                        panel('Inbox')
                      }}
                    >
                      Orientation
                    </button>
                  ) : (
                    <>
                      <button aria-pressed={!reading && current === 'Inbox'} onClick={inbox}>
                        Mail {unread ? '[1]' : ''}
                      </button>
                      <button
                        aria-pressed={!reading && current === 'Contract'}
                        disabled={hiddenJob && !unread}
                        onClick={openJob}
                      >
                        Contract
                      </button>
                    </>
                  )}
                  {guiding && (
                    <button aria-pressed={reading} onClick={() => (reading ? putAway() : manual())}>
                      Handbook
                    </button>
                  )}
                </div>
                <motion.div
                  className={s.paper}
                  key={selected + current + (current === 'Guide' ? p.stage : '')}
                  {...transmission}
                >
                  {current === 'Guide' ? (
                    <Guide game={game} name={name} terminal={focus} manual={() => manual()} />
                  ) : current === 'Inbox' ? (
                    <Inbox game={game} receipt={receipt} open={openJob} />
                  ) : (
                    <Brief
                      game={game}
                      read={manual}
                      receipt={() => receipt(contracts.findIndex((c) => c.id === selected))}
                      assess={() => setTool('Archivist assessment')}
                    />
                  )}
                </motion.div>
              </motion.div>
            </section>
          </div>
        </main>
        {reading && (
          <Handbook
            key={entry}
            entry={entry}
            close={putAway}
            notes={p.notes}
            bookmarks={p.bookmarks}
            mark={game.bookmark}
            save={(notes) => game.patch({ notes })}
            visit={() => game.lesson('reference')}
            replay={
              status === 'Online'
                ? () => {
                    game.lesson('replay')
                    inbox()
                  }
                : undefined
            }
          />
        )}
        {p.stage === 'reference' || p.stage === 'return' ? (
          <div className={s.tip}>
            {p.stage === 'reference'
              ? 'Open a handbook article →'
              : 'Focus the terminal to finish orientation.'}
            <button onClick={() => game.lesson('skip')}>Skip tutorial</button>
          </div>
        ) : null}
        <footer className={s.log}>
          <button onClick={() => setTool('System log')}>
            <Activity size={16} /> {name} · Log
          </button>
          {phase === 'validating'
            ? 'Validating in Linux…'
            : warning
              ? 'Save warning'
              : saving
                ? 'Saving…'
                : 'Profile saved'}
          <small>Back up source before reload</small>
        </footer>
        {paid !== undefined ? (
          <Settlement index={paid} close={() => setPaid(undefined)} inspect={() => receipt(paid)} />
        ) : (
          mail &&
          unread &&
          !guiding && (
            <motion.aside className={s.alert} {...notify} aria-live="polite">
              <Mail />
              <button onClick={openJob}>
                NEW TRANSMISSION
                <br />
                {job.id} // {job.title}
              </button>
              <button aria-label="Dismiss transmission" onClick={() => setMail(false)}>
                <X />
              </button>
            </motion.aside>
          )
        )}
        {tool && (
          <Tools game={game} view={tool} close={() => setTool('')} leave={leave}>
            {tool === 'Transaction' ? (
              <Receipt index={index} />
            ) : tool === 'Wallet' ? (
              <>
                <h2>
                  <Wallet />${p.cash}.00
                </h2>
                <p>Operator account · {name}</p>
                <p>Opening credit +$100</p>
                {p.done.map((id, i) => (
                  <button key={id} className="option" onClick={() => receipt(i)}>
                    {id} · {contracts[i].title} +${contracts[i].reward}
                  </button>
                ))}
                {p.owned && <p>Harbor dusk −$120</p>}
              </>
            ) : tool === 'System log' ? (
              <>
                <h2>
                  <Activity />
                  System events
                </h2>
                {events.length ? (
                  events.map((line, i) => (
                    <p key={i} className="mono">
                      › {line}
                    </p>
                  ))
                ) : (
                  <p>Waiting for power</p>
                )}
              </>
            ) : tool === 'Career' ? (
              <Career p={p} name={name} open={setTool} />
            ) : (
              <Assessment game={game} startArchive={tool === 'Archivist assessment'} />
            )}
          </Tools>
        )}
      </motion.div>
    </Room>
  )
}

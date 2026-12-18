import { Inbox as Tray, MailOpen, Mail, LockKeyhole, CircleCheck, Compass } from 'lucide-react'
import { useStore } from 'zustand'
import type { Game } from '@/game/session'
import { contracts } from '@/content/contracts'
import { DispatchArt } from './DispatchArt'
import s from './Inbox.module.css'
export function Inbox({ game, open }: { game: Game; open: () => void }) {
  const { profile: p, selected, phase } = useStore(game.store)
  const current = contracts.find((c) => c.id === selected)!
  return (
    <section className={s.inbox}>
      <header className="bar">
        <Tray />
        Inbox
        <span className="ml-auto mono">
          {p.done.length} / {contracts.length} paid
        </span>
      </header>
      {contracts.map((c, i) => {
        const paid = p.done.includes(c.id),
          locked = i > p.done.length
        const Icon = paid ? CircleCheck : locked ? LockKeyhole : c.id === selected ? MailOpen : Mail
        return (
          <button
            key={c.id}
            disabled={locked || (!!p.active && p.active !== c.id) || phase === 'setting up'}
            aria-pressed={selected === c.id}
            onClick={() => {
              game.select(c.id)
              open()
            }}
          >
            <Icon />
            <span>
              <strong>{c.title}</strong>
              <small>
                {c.id} · {paid ? 'Paid' : locked ? 'Locked' : p.active ? 'Active' : 'Available'}
              </small>
            </span>
            <b>${c.reward}</b>
          </button>
        )
      })}
      <article>
        <DispatchArt />
        <div className={s.body}>
          <div className="flex items-center gap-3">
            <Compass size={32} />
            <div>
              <strong>Mara Chen</strong>
              <small>Northstar Logistics</small>
            </div>
          </div>
          <p>{current.message}</p>
          <span className="mono">— Mara, Dispatch</span>
        </div>
      </article>
    </section>
  )
}

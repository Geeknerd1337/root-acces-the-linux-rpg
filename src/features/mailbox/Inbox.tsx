import { Mail, CheckCheck, Radio, ChevronRight } from 'lucide-react'
import { useStore } from 'zustand'
import type { Game } from '@/game/session'
import { contracts } from '@/content/contracts'
import s from './Inbox.module.css'

export function Inbox({
  game,
  open,
  receipt,
}: {
  game: Game
  open: () => void
  receipt: (index: number) => void
}) {
  const { profile: p, phase, status, message } = useStore(game.store)
  const current = contracts[p.done.length]
  return (
    <section className={s.inbox}>
      <h1>
        <Radio /> Network queue
      </h1>
      {p.delivery > 0 ? (
        <div>
          <p>Waiting for dispatch · {p.delivery}s</p>
          <button className="option" disabled={status !== 'Online'} onClick={() => game.tick(60)}>
            Check mail now
          </button>
        </div>
      ) : current ? (
        <button
          className={s.transmission}
          disabled={phase === 'setting up' || phase === 'validating'}
          onClick={open}
        >
          <Mail />
          <span>
            <small>Northstar Logistics / {current.id}</small>
            <strong>{current.title}</strong>
          </span>
          {p.delivery === -1 ? 'NEW' : <ChevronRight />}
        </button>
      ) : (
        <p>All transmissions settled.</p>
      )}
      {message && <p role="status">{message}</p>}
      <h2 className="label">Archive // {p.done.length} paid</h2>
      {p.done.map((id, i) => (
        <button className={s.item} key={id} onClick={() => receipt(i)}>
          <CheckCheck />
          {contracts[i].title}
          <b>+${contracts[i].reward}</b>
        </button>
      ))}
      {!p.done.length && <p>Settled contracts and receipts appear here.</p>}
    </section>
  )
}

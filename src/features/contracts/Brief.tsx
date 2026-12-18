import { useState } from 'react'
import { ArrowRight, Lightbulb, BookOpen, RotateCcw, Check, Star, Banknote } from 'lucide-react'
import { motion } from 'motion/react'
import { useStore } from 'zustand'
import type { Game } from '@/game/session'
import { articles } from '@/content/handbook'
import { contracts } from '@/content/contracts'
import { reward } from '@/shared/motion'
import s from './Brief.module.css'

export function Brief({
  game,
  read,
  assess,
}: {
  game: Game
  read: (id: string) => void
  assess: () => void
}) {
  const { selected, phase, status, message, profile, transferring } = useStore(game.store)
  const job = contracts.find((c) => c.id === selected)!
  const count = profile.hints[selected]
  const [show, setShow] = useState(false)
  const paid = phase === 'completed',
    offered = phase === 'offered',
    active = phase === 'active' || phase === 'needs work'
  const next = contracts[profile.done.length]
  return (
    <div className={s.brief}>
      <div className="flex items-center justify-between">
        <b className="label">Contract {job.id}</b>
        <span className={s.stamp}>{paid ? 'Paid' : phase}</span>
      </div>
      <h1>{job.title}</h1>
      <div className={s.pay}>
        <Banknote /> ${job.reward}
        <Star /> +{job.reputation} REP
      </div>
      <h2 className="label">Objectives</h2>
      {job.tasks.map((task, i) => (
        <div className={s.task} key={task}>
          <b>{paid ? <Check size={15} /> : i + 1}</b>
          <p>{task}</p>
        </div>
      ))}
      <button className={s.link} onClick={() => read(job.reference)}>
        <BookOpen />
        {articles.find((a) => a.id === job.reference)?.title}
      </button>
      {!paid && (
        <details open={show} onToggle={(e) => setShow(e.currentTarget.open)}>
          <summary>
            <Lightbulb />
            Free hints <span className="ml-auto mono">{count} / 4</span>
          </summary>
          {job.hints.slice(0, count).map((h) => (
            <p key={h}>{h}</p>
          ))}
          {count < 4 && (
            <button className={s.link} onClick={game.hint}>
              {['Get a nudge', 'Show a tool', 'Explain the method', 'Reveal walkthrough'][count]}
            </button>
          )}
        </details>
      )}
      <div className="mt-auto pt-4">
        {message && (
          <motion.p role="status" {...reward} className={s.feedback}>
            {message}
            {paid && message === 'Payment received' && ` · +$${job.reward}`}
          </motion.p>
        )}
        {paid ? (
          next ? (
            <button className="primary" onClick={() => game.select(next.id)}>
              Next contract <ArrowRight />
            </button>
          ) : (
            <>
              <strong>All {contracts.length} contracts paid.</strong>
              <button className="primary mt-3" onClick={assess}>
                Archivist assessment <ArrowRight />
              </button>
            </>
          )
        ) : (
          <div className="flex gap-2">
            {active && (
              <button
                disabled={transferring}
                title="Reset contract"
                aria-label="Reset contract"
                className={s.reset}
                onClick={() => {
                  if (
                    confirm(
                      'Reset this job to its starter files? Current edits will be lost. Source backups stay available.',
                    )
                  )
                    void game.run('setup')
                }}
              >
                <RotateCcw />
              </button>
            )}
            <button
              className="primary"
              disabled={transferring || status !== 'Online' || !(active || offered)}
              onClick={() => void game.run(offered ? 'setup' : 'validate')}
            >
              {offered ? 'Accept contract' : active ? 'Submit work' : phase}
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

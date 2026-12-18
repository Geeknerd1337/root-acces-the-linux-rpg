import { useState } from 'react'
import { ArrowRight, Lightbulb, BookOpen, RotateCcw, Check, Star, Banknote } from 'lucide-react'
import { motion } from 'motion/react'
import { useStore } from 'zustand'
import type { Game } from '@/game/session'
import { articles } from '@/content/handbook'
import { contracts } from '@/content/contracts'
import { reward, stamp } from '@/shared/motion'
import s from './Brief.module.css'

const lessons: Record<string, string> = {
  C01: 'Use find records to list paths or grep -r to search contents. Redirect the ID with > and check your file using cat. ',
  C02: 'BusyBox vi uses Vim-style modes. Press i to insert, Esc for normal mode, then :wq and Enter to save. :q! quits without saving.',
  C03: 'Read ls -l from left to right. Check owner, group and other permissions. Use id dispatch to inspect groups.',
  C04: 'Try cc -Wall copy.c -o copy then ./copy sample.bin trial.bin. Use echo $? to see its exit status.',
}
export function Brief({
  game,
  read,
  assess,
  receipt,
}: {
  game: Game
  read: (id: string) => void
  assess: () => void
  receipt: () => void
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
        <b className="label">Transmission // {job.id}</b>
        <motion.span key={phase} {...(paid ? stamp : {})} className={s.stamp}>
          {paid ? 'Paid' : phase}
        </motion.span>
      </div>
      <h1>{job.title}</h1>
      <article>
        <small>FROM &nbsp; Mara Chen · Northstar Logistics</small>
        <p>{job.message}</p>
      </article>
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
      {active && !profile.dismissed.includes(job.id) && lessons[job.id] && (
        <aside>
          <button
            aria-label="Dismiss tip"
            className="float-right px-2"
            onClick={() => game.dismiss(job.id)}
          >
            ×
          </button>
          <b>FIELD TIP</b> {lessons[job.id]}
          {job.id === 'C01' && (
            <button className="underline" onClick={() => read('output')}>
              Pipes &amp; redirection
            </button>
          )}
        </aside>
      )}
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
          <motion.p
            role="status"
            {...reward}
            data-error={phase === 'needs work' || phase === 'recovery'}
            className={s.feedback}
          >
            {message}
            {paid && message === 'Payment received' && ` · +$${job.reward}`}
          </motion.p>
        )}
        {paid && (
          <button className={s.link} onClick={receipt}>
            View receipt ↗
          </button>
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

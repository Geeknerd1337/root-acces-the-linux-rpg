import { useState, useEffect } from 'react'
import { motion, animate, useReducedMotion } from 'motion/react'
import { Stamp, Star, Coins, X } from 'lucide-react'
import { contracts } from '@/content/contracts'
import { notify, stamp } from '@/shared/motion'
import s from './Settlement.module.css'
export function Counter({ value }: { value: number }) {
  const [number, set] = useState(value)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (number === value) return
    if (reduce || number > value) {
      set(value)
      return
    }
    const animation = animate(number, value, {
      duration: 0.68,
      ease: 'easeOut',
      onUpdate: (n) => set(Math.round(n)),
    })
    return () => animation.stop()
    // A new count starts only when its destination changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce])
  return <>{number}</>
}
export function Settlement({
  index,
  close,
  inspect,
}: {
  index: number
  close: () => void
  inspect: () => void
}) {
  const job = contracts[index]
  return (
    <motion.aside className={s.settlement} {...notify} aria-live="polite">
      <div>
        <Stamp /> CONTRACT COMPLETE{' '}
        <button className="ml-auto" aria-label="Dismiss payment" onClick={close}>
          <X />
        </button>
      </div>
      <p>
        {job.id} // {job.title}
      </p>
      <div>
        <Coins /> +${job.reward}.00 <Star /> +{job.reputation} REP
      </div>
      <motion.strong {...stamp}>SETTLED</motion.strong>
      <button onClick={inspect}>Inspect receipt →</button>
    </motion.aside>
  )
}
export function Receipt({ index }: { index: number }) {
  const job = contracts[index]
  return (
    <div className={s.receipt}>
      <h2>Settlement // {job.id}</h2>
      <p>Northstar Logistics · {job.title}</p>
      <p>{job.message}</p>
      {job.tasks.map((t) => (
        <p key={t}>✓ {t}</p>
      ))}
      <strong>
        PAID &nbsp; +${job.reward}.00 &nbsp; +{job.reputation} REP
      </strong>
      <p className="mono">{job.objective} · Verified in Linux</p>
      <p>
        {index === contracts.length - 1
          ? 'Archivist certification requires the separate knowledge check.'
          : 'Next dispatch authorized.'}
      </p>
    </div>
  )
}

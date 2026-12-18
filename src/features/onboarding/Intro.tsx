import { useState } from 'react'
import { motion } from 'motion/react'
import { Room } from '@/shared/Room'
import { screenIn } from '@/shared/motion'
import s from './Intro.module.css'

const sequence = [
  [
    'Secondhand',
    'The seller wanted fifty for the ATLAS. You offered to fix his printer. He threw in the keyboard.',
  ],
  [
    '23:48  //  Friday',
    'The rain is picking up. Down at Northstar, a dispatcher needs a hand before the night shift rolls out.',
  ],
  [
    'First shift',
    'Your operator account is live. You have $100, a Linux workstation and no reputation yet. Make the first delivery count.',
  ],
]
export function Intro({ done }: { done: () => void }) {
  const [n, set] = useState(0)
  return (
    <Room>
      <main className={s.intro}>
        <section>
          <motion.div key={n} {...screenIn}>
            <span className="label">Operator log &nbsp; / &nbsp; 0{n + 1} — 03</span>
            <h1>{sequence[n][0]}</h1>
            <p>{sequence[n][1]}</p>
          </motion.div>
          <footer>
            <button onClick={done}>Skip intro</button>
            <button
              autoFocus
              className="primary"
              onClick={() => (n === sequence.length - 1 ? done() : set(n + 1))}
            >
              {n === 2 ? 'Take a seat' : 'Next'} →
            </button>
          </footer>
        </section>
      </main>
    </Room>
  )
}

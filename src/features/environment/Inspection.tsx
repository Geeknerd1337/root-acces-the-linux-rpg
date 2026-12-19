import { motion } from 'motion/react'
import { appear } from '@/shared/motion'
import { audio } from '@/shared/audio'
import s from './Workstation.module.css'
export function Inspection({
  tower,
  opened,
  open,
  dusk,
  on,
  back,
}: {
  tower: boolean
  opened: boolean
  open: () => void
  dusk: boolean
  on: boolean
  back: () => void
}) {
  return (
    <motion.aside
      {...appear}
      className={s.card}
      aria-label={tower ? 'Hardware inspection' : 'Equipment delivery'}
    >
      <small>{tower ? '01   /   HARDWARE' : '02   /   RECEIVING'}</small>
      <h2>{tower ? 'ATLAS Series 4000' : 'Field service kit'}</h2>
      {tower ? (
        <dl>
          <dt>Processor</dt>
          <dd>x86 · v86</dd>
          <dt>Guest memory</dt>
          <dd>128 MiB</dd>
          <dt>Console</dt>
          <dd>ttyS0</dd>
          <dt>Power</dt>
          <dd>{on ? 'On' : 'Off'}</dd>
          <dt>Finish</dt>
          <dd>{dusk ? 'Harbor dusk' : 'Factory'}</dd>
        </dl>
      ) : opened ? (
        <p>One ATLAS service kit and a spare cable. Decorative only.</p>
      ) : (
        <>
          <p>
            ATLAS Parts Division
            <br />
            Service supplies · 1 package
          </p>
          <button
            onClick={() => {
              audio.play('parcel')
              open()
            }}
          >
            Open package
          </button>
        </>
      )}
      <button aria-label="Back to desk" onClick={back}>
        ← Back to desk
      </button>
    </motion.aside>
  )
}

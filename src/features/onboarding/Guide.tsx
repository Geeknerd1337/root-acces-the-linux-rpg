import { useStore } from 'zustand'
import { Radio, Terminal, BookOpen, Mail } from 'lucide-react'
import type { Game } from '@/game/session'
import s from './Guide.module.css'
const prompts = {
  power: ['ATLAS / 4000', 'Use the power switch on the monitor to start Linux.'],
  packet: [
    'Welcome packet',
    'Mara Chen · Northstar Logistics. Your network account is ready. Open your first transmission.',
  ],
  focus: ['Shell access', 'Select Terminal or click inside the display to focus the Linux shell.'],
  command: [
    'Working directory',
    'Run pwd to print your location. Send the path to a file so the workstation can check it.',
  ],
  manual: ['Open the handbook', 'Select Handbook in the dock. It stays open while you work.'],
  reference: ['Command index', 'Open any command reference. Try Paths & navigation.'],
  return: ['Back to the shell', 'Click the terminal again. Leave the manual open if you like.'],
}
export function Guide({
  game,
  name,
  terminal,
  manual,
}: {
  game: Game
  name: string
  terminal: () => void
  manual: () => void
}) {
  const {
    profile: { stage, cash },
    status,
    message,
  } = useStore(game.store)
  if (stage === 'ready' || stage === 'intro') return null
  const [title, body] = prompts[stage]
  return (
    <section className={s.guide}>
      <b className="label">
        <Radio size={16} /> Operator link / 0{Object.keys(prompts).indexOf(stage) + 1}
      </b>
      <h1>{title}</h1>
      <p>{body}</p>
      {stage === 'packet' && (
        <button
          className="primary"
          disabled={status !== 'Online'}
          onClick={() => game.lesson('open')}
        >
          <Mail />
          Open packet
        </button>
      )}
      {stage === 'focus' && (
        <p>
          Welcome, {name}. Your account has ${cash}. Mail brings contracts. The handbook is free,
          and you can retry any assignment.
        </p>
      )}
      {stage === 'command' && (
        <>
          <code>pwd &gt; /work/location</code>
          <p>Here, &gt; redirects output into a file.</p>
          <button className="primary" onClick={() => void game.verifyExercise()}>
            Check file
          </button>
          {message && <p role="status">{message}</p>}
        </>
      )}
      {(stage === 'focus' || stage === 'return') && (
        <button className="primary" onClick={terminal}>
          <Terminal />
          Focus terminal
        </button>
      )}
      {(stage === 'manual' || stage === 'reference') && (
        <button className="primary" onClick={manual}>
          <BookOpen />
          Open handbook
        </button>
      )}
      {stage !== 'power' && (
        <button className="option" onClick={() => game.lesson('skip')}>
          Skip tutorial
        </button>
      )}
    </section>
  )
}

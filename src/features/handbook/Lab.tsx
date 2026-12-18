import { useState } from 'react'
import s from './Handbook.module.css'

export function Lab({ permissions }: { permissions: boolean }) {
  const [mask, setMask] = useState(0o640)
  const [[a, b], set] = useState([0, 0])
  const [shared, toggle] = useState(true)
  if (permissions)
    return (
      <section className={s.lab}>
        <b>Concept lab // file mode</b>
        {['Owner', 'Group', 'Other'].map((name, i) => (
          <div key={name}>
            {name}
            {[4, 2, 1].map((bit, j) => {
              const value = bit << ((2 - i) * 3)
              return (
                <button
                  key={bit}
                  aria-pressed={!!(mask & value)}
                  onClick={() => setMask(mask ^ value)}
                >
                  {'rwx'[j]}
                </button>
              )
            })}
          </div>
        ))}
        <code>chmod {mask.toString(8).padStart(3, '0')} file</code>
      </section>
    )
  return (
    <section className={s.lab}>
      <b>Concept lab // file offsets</b>
      <p>Choose how B was opened. Read one byte at a time.</p>
      <div>
        <button
          aria-pressed={shared}
          onClick={() => {
            toggle(true)
            set([0, 0])
          }}
        >
          dup(A)
        </button>
        <button
          aria-pressed={!shared}
          onClick={() => {
            toggle(false)
            set([0, 0])
          }}
        >
          open()
        </button>
      </div>
      <svg viewBox="0 0 300 88" aria-label="Descriptor connections" role="img">
        <path
          d={shared ? 'M52 22H99L128 44H166 M52 66H99L128 44' : 'M52 22H166 M52 66H166'}
          stroke="var(--cyan)"
          fill="none"
        />
        <g fill="var(--ink)">
          <text x="8" y="27">
            A
          </text>
          <text x="8" y="71">
            B
          </text>
          <text x="176" y={shared ? 49 : 27}>
            offset {a}
          </text>
          {!shared && (
            <text x="176" y="71">
              offset {b}
            </text>
          )}
        </g>
      </svg>
      <div>
        {[a, b].map((n, i) => (
          <button
            key={i}
            disabled={n >= 6}
            onClick={() => set(shared ? [a + 1, a + 1] : i ? [a, b + 1] : [a + 1, b])}
          >
            Read {'AB'[i]} · {'ABCDEF'[n] ?? 'EOF'}
          </button>
        ))}
        <button onClick={() => set([0, 0])}>Reset</button>
      </div>
    </section>
  )
}

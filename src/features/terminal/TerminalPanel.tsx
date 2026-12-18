import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { Minus, Plus, SquareTerminal } from 'lucide-react'
import type { GuestRuntime } from '@/runtime/GuestRuntime'
import s from './TerminalPanel.module.css'

export function TerminalPanel({
  guest,
  status,
  font,
  change,
  ref,
}: {
  ref: Ref<{ focus: () => void }>
  guest: GuestRuntime
  status: string
  font: number
  change: (font: number) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState('')
  const live = useRef<{ term: Terminal; fit: FitAddon } | null>(null)
  useImperativeHandle(ref, () => ({ focus: () => live.current?.term.focus() }), [])
  useEffect(() => {
    const node = host.current!
    const color = (name: string) => getComputedStyle(node).getPropertyValue(name).trim()
    const term = new Terminal({
      fontFamily: 'Consolas, monospace',
      lineHeight: 1.23,
      scrollback: 2500,
      theme: {
        background: color('--screen'),
        foreground: color('--phosphor'),
        cursor: color('--success'),
        brightGreen: color('--success'),
        brightBlue: color('--sky'),
        blue: color('--sky'),
      },
    })
    const fit = new FitAddon()
    live.current = { term, fit }
    term.loadAddon(fit)
    term.open(node)
    // Bound queued writes even if a guest process floods the console.
    let queued = 0
    let dropped = false
    const off = guest.onOutput((bytes) => {
      if (queued > 256 * 1024) {
        dropped = true
        return
      }
      if (dropped) {
        term.writeln('\r\n[Console overflow — output skipped]')
        dropped = false
      }
      queued += bytes.length
      term.write(bytes, () => {
        queued -= bytes.length
      })
    })
    term.onData((text) => guest.input(text))
    term.onResize(({ rows, cols }) => {
      setSize(cols + ' × ' + rows)
      guest.resize(rows, cols)
    })
    const observer = new ResizeObserver(() => fit.fit())
    observer.observe(node)
    return () => {
      observer.disconnect()
      off()
      term.dispose()
      live.current = null
    }
  }, [guest])
  useEffect(() => {
    if (live.current) {
      live.current.term.options.fontSize = font
      live.current.fit.fit()
    }
  }, [font])
  return (
    <section id="terminal" className={s.panel} aria-label="Linux terminal">
      <header className="bar">
        <SquareTerminal />
        Terminal<span className="ml-auto mono">ttyS0</span>
      </header>
      <div className={s.screen}>
        {status !== 'Online' && (
          <div role="status" className={s.overlay}>
            {status === 'Booting' ? 'Starting Linux…' : 'Guest unavailable. Reboot in Settings.'}
          </div>
        )}
        <div ref={host} className={s.host} />
      </div>
      <footer className="flex items-center gap-2 mono">
        <span>ash</span>
        <span>·</span>
        {size}
        <button
          className="ml-auto"
          aria-label="Decrease terminal font"
          disabled={font <= 12}
          onClick={() => change(font - 1)}
        >
          <Minus />
        </button>
        {font}px
        <button
          aria-label="Increase terminal font"
          disabled={font >= 21}
          onClick={() => change(font + 1)}
        >
          <Plus />
        </button>
      </footer>
    </section>
  )
}

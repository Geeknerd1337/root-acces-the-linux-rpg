import { Inspection } from './Inspection'
import { Component, Suspense, lazy, useRef, useState, useEffect } from 'react'
import {
  Monitor,
  BookOpen,
  LampDesk,
  PcCase,
  Package,
  Crosshair,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import { labels, limits, type View, type Interaction, type SceneProps } from './presentation'
import type { RoomSettings } from '@/game/profile'
import { audio } from '@/shared/audio'
import s from './Workstation.module.css'
const Scene = lazy(() => import('./Scene'))
class Boundary extends Component<{ fail: () => void; children: React.ReactNode }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}
const icons = {
  computer: Monitor,
  manual: BookOpen,
  lamp: LampDesk,
  tower: PcCase,
  delivery: Package,
}
type Props = Pick<SceneProps, 'state' | 'fail' | 'reduced' | 'dusk' | 'mail' | 'on'> & {
  settings: RoomSettings
  go: (view: View) => void
  change: (prefs: Partial<RoomSettings>) => void
}
export function Workstation({ settings, go, change, ...props }: Props) {
  const { state, reduced } = props
  const [hot, hover] = useState<Interaction>()
  const look = useRef({ x: 0, y: 0, home: 0, step: 0, wake: () => {} })
  const controls = useRef<HTMLElement>(null)
  const [loaded, ready] = useState(false)
  useEffect(() => {
    if (!state.moving && state.target !== 'computer' && state.target !== 'manual')
      controls.current?.focus({ preventScroll: true })
  }, [state.moving, state.target])
  const seated = state.target === 'room' && !state.moving
  const hidden = state.target === 'computer' && !state.moving
  function pan(x = 0, y = 0, home = false) {
    const input = look.current
    if (home) input.home++
    if (input.x === x && input.y === y && !home) return
    input.x = x
    input.y = y
    input.wake()
  }
  function step(direction: number) {
    look.current.step += direction
    look.current.wake()
  }
  function interact(id: Interaction) {
    pan()
    hover(undefined)
    audio.start()
    audio.play(id === 'lamp' ? 'switch' : id === 'manual' ? 'page' : 'lean')
    if (id === 'lamp') {
      change({ lamp: !settings.lamp })
      return
    }
    go(id)
  }
  function edge(f: number) {
    return Math.sign(f - 0.5) * Math.max(0, 1 - Math.min(f, 1 - f) / limits.edge)
  }
  return (
    <section
      className={s.room}
      tabIndex={-1}
      ref={controls}
      style={{ visibility: hidden ? 'hidden' : 'visible' }}
      aria-label="Workstation"
      inert={hidden || state.moving}
      onKeyDown={(e) => {
        if (
          !state.moving &&
          e.key === 'Escape' &&
          (state.target === 'tower' || state.target === 'delivery')
        )
          go('room')
        if (!seated) return
        if (e.key === 'Home') pan(0, 0, true)
        if (e.key.startsWith('Arrow')) {
          e.preventDefault()
          pan(
            Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
            Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp'),
          )
        }
      }}
      onKeyUp={() => pan()}
      onBlur={() => pan()}
    >
      <div
        className={s.stage}
        style={{ cursor: seated && hot ? 'pointer' : undefined }}
        onPointerMove={(e) => {
          if (!seated || e.pointerType === 'touch' || reduced) return
          const r = e.currentTarget.getBoundingClientRect()
          pan(edge((e.clientX - r.left) / r.width), edge((e.clientY - r.top) / r.height) * 0.64)
        }}
        onPointerLeave={() => pan()}
      >
        <Boundary fail={props.fail}>
          <Suspense fallback={null}>
            <Scene
              ready={ready}
              key={settings.graphics}
              {...props}
              {...settings}
              low={settings.graphics === 'low'}
              look={look}
              hover={hover}
              interact={interact}
            />
          </Suspense>
        </Boundary>
      </div>
      {seated && !loaded && (
        <div className={s.loading}>
          Preparing desk…{' '}
          <button
            onClick={() => {
              go('computer')
              change({ graphics: 'off' })
            }}
          >
            Continue in 2D
          </button>
        </div>
      )}
      {seated && (
        <nav aria-label="Desk controls" className={s.controls}>
          <button aria-label="Look left" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Center view" onClick={() => pan(0, 0, true)}>
            <Crosshair />
          </button>
          <button aria-label="Look right" onClick={() => step(1)}>
            <ArrowRight />
          </button>
          {(Object.keys(icons) as Interaction[]).map((id) => {
            const Icon = icons[id]
            return (
              <button
                key={id}
                data-hot={hot === id}
                aria-pressed={id === 'lamp' ? settings.lamp : undefined}
                onClick={() => interact(id)}
              >
                <Icon />
                {labels[id]}
              </button>
            )
          })}
        </nav>
      )}
      {!state.moving && (state.target === 'tower' || state.target === 'delivery') && (
        <Inspection
          tower={state.target === 'tower'}
          opened={settings.opened}
          open={() => change({ opened: true })}
          dusk={props.dusk}
          on={props.on}
          back={() => {
            audio.play('lean')
            go('room')
          }}
        />
      )}
    </section>
  )
}

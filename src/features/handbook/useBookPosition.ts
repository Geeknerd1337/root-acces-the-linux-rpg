import { useRef, useLayoutEffect, useCallback, type PointerEvent, type KeyboardEvent } from 'react'
import { useMotionValue } from 'motion/react'

// Translate the entire volume, never the live terminal or the underlying window.
export function useBookPosition() {
  const book = useRef<HTMLElement>(null)
  const x = useMotionValue(0),
    y = useMotionValue(0)
  const grab = useRef<{ id: number; dx: number; dy: number } | undefined>(undefined)
  const move = useCallback(
    (left: number, top: number) => {
      const node = book.current
      if (!node) return
      const minX = 12 - node.offsetLeft,
        minY = 8 - node.offsetTop
      x.set(Math.max(minX, Math.min(left, minX + window.innerWidth - node.offsetWidth - 24)))
      y.set(Math.max(minY, Math.min(top, minY + window.innerHeight - node.offsetHeight - 52)))
    },
    [x, y],
  )
  useLayoutEffect(() => {
    const fit = () => move(x.get(), y.get())
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [move, x, y])
  function reset() {
    x.set(0)
    y.set(0)
  }
  const drag = {
    onPointerDown(e: PointerEvent) {
      if (e.button !== 0 || !e.isPrimary) return
      e.currentTarget.setPointerCapture(e.pointerId)
      grab.current = { id: e.pointerId, dx: e.clientX - x.get(), dy: e.clientY - y.get() }
    },
    onPointerMove(e: PointerEvent) {
      const start = grab.current
      if (start?.id === e.pointerId) move(e.clientX - start.dx, e.clientY - start.dy)
    },
    onLostPointerCapture() {
      grab.current = undefined
    },
    onDoubleClick: reset,
  }
  function nudge(e: KeyboardEvent) {
    const step = e.shiftKey ? 80 : 20
    const shift: Record<string, number[]> = {
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
    }
    if (e.key === 'Home') reset()
    else if (shift[e.key]) move(x.get() + shift[e.key][0], y.get() + shift[e.key][1])
    else return
    e.preventDefault()
  }
  return { book, x, y, drag, nudge, reset }
}

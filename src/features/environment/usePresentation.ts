import { useEffect, useReducer, useState, useCallback } from 'react'
import { useReducedMotion } from 'motion/react'
import { audio } from '@/shared/audio'
import { leanMs } from '@/shared/motion'
import { navigate } from './presentation'
import type { RoomSettings } from '@/game/profile'
let available: boolean | undefined
function supported() {
  if (available !== undefined) return available
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    available = !!gl
  } catch {
    available = false
  }
  return available
}
export function usePresentation(
  settings: RoomSettings,
  blocked: boolean,
  terminal: React.RefObject<{ focus: () => void } | null>,
  online: boolean,
) {
  const [failed, setFailed] = useState(() => !supported())
  const enabled = !failed && settings.graphics !== 'off'
  const reduced = !!useReducedMotion()
  const [state, dispatch] = useReducer(navigate, {
    target: enabled ? 'room' : 'computer',
    moving: false,
  } as const)
  const fail = useCallback(() => {
    setFailed(true)
    dispatch('fallback')
  }, [])
  const computer = state.target === 'computer'
  useEffect(() => {
    if (!state.moving) return
    const handle = setTimeout(() => dispatch('settle'), reduced ? 0 : leanMs)
    return () => clearTimeout(handle)
  }, [state.moving, reduced])
  useEffect(() => {
    if (online && enabled && computer && !state.moving && !blocked) terminal.current?.focus()
  }, [enabled, computer, state.moving, terminal, blocked, online])
  useEffect(() => {
    if (blocked || !enabled || !computer || state.moving || settings.shortcut === 'none') return
    function key(e: KeyboardEvent) {
      if (
        !e.repeat &&
        e.altKey &&
        e.shiftKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.code === 'Key' + settings.shortcut
      ) {
        e.preventDefault()
        e.stopPropagation()
        audio.play('lean')
        dispatch('room')
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [blocked, enabled, computer, state.moving, settings.shortcut])
  return { enabled, failed, computer, state, dispatch, reduced, fail }
}

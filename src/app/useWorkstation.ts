import { useEffect, useState } from 'react'
import type { Game } from '@/game/session'
import { topics } from '@/content/archivist'
import { audio } from '@/shared/audio'

export function useWorkstation(game: Game, paused: boolean) {
  const [paid, setPaid] = useState<number>()
  const [mail, setMail] = useState(false)
  useEffect(() => {
    if (paused) return
    let last = performance.now(),
      elapsed = 0
    function reset() {
      last = performance.now()
    }
    document.addEventListener('visibilitychange', reset)
    const timer = setInterval(() => {
      const now = performance.now(),
        delta = now - last
      last = now
      if (document.hidden || delta > 1500) return
      elapsed += delta
      if (elapsed >= 1000) {
        game.tick()
        elapsed -= 1000
      }
    }, 250)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [paused, game])
  useEffect(() => {
    let chime: ReturnType<typeof setTimeout>, rank: ReturnType<typeof setTimeout>
    const off = game.store.subscribe(({ profile: p, status }, { profile: before, status: was }) => {
      if (p.dusk !== before.dusk) audio.play('install')
      if (was !== 'Online' && status === 'Online') audio.play('boot')
      if (p.delivery === -1 && before.delivery !== -1) {
        audio.play('mail')
        setMail(true)
      }
      if (p.delivery === 0) setMail(false)
      if (p.done.length > before.done.length) {
        audio.play('valid')
        setPaid(before.done.length)
        chime = setTimeout(() => audio.play('payment'), 160)
        rank = setTimeout(() => audio.play('rank'), 580)
      }
      if (p.archivist.passed === topics.length && before.archivist.passed !== topics.length)
        audio.play('rank')
      if (p.done.length < before.done.length) setPaid(undefined)
    })
    return () => {
      off()
      clearTimeout(chime)
      clearTimeout(rank)
    }
  }, [game])
  useEffect(() => {
    if (paid === undefined) return
    const t = setTimeout(() => setPaid(undefined), 3600)
    return () => clearTimeout(t)
  }, [paid])
  return { paid, setPaid, mail, setMail }
}

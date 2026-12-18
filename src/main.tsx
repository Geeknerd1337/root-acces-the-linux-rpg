import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { Linux } from '@/runtime/v86'
import { session } from '@/game/session'
import { load } from '@/storage/profile'
import { Desktop } from '@/app/Desktop'
import '@/shared/styles/tokens.css'

async function start() {
  const guest = new Linux()
  const { profile, save, warning, library } = await load()
  const game = session(guest, profile, save, warning, library)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <Desktop guest={guest} game={game} />
      </MotionConfig>
    </StrictMode>,
  )
  void game.reboot()
  if (import.meta.hot) import.meta.hot.dispose(() => guest.dispose())
}
void start()

import type { ReactNode } from 'react'
import s from './Room.module.css'

export function Room({ children, dusk = false }: { children: ReactNode; dusk?: boolean }) {
  return (
    <div className={s.room} data-theme={dusk ? 'dusk' : 'midnight'}>
      {children}
    </div>
  )
}

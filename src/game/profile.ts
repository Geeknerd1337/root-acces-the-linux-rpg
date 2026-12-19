import { delays, type Stage } from './orientation'
import type { Exam } from './archivist'
import { topics } from '@/content/archivist'
import { contracts } from '@/content/contracts'
import type { ContractId } from '@/runtime/GuestRuntime'
export interface Sound {
  muted: boolean
  music: number
  ambience: number
  effects: number
}
export interface RoomSettings {
  graphics: 'standard' | 'low' | 'off'
  sensitivity: number
  shortcut: 'R' | 'X' | 'none'
  lamp: boolean
  opened: boolean
}
export interface Profile {
  room: RoomSettings
  stage: Stage
  delivery: number
  bookmarks: string[]
  dismissed: string[]
  sound: Sound
  version: 1
  cash: number
  reputation: number
  done: ContractId[]
  hints: Record<ContractId, number>
  notes: string
  owned: boolean
  dusk: boolean
  font: number
  attempts: number
  understood: boolean
  archivist: Exam
  active: ContractId | null
}
export function initial(): Profile {
  return {
    version: 1,
    room: { graphics: 'standard', sensitivity: 100, shortcut: 'R', lamp: true, opened: false },
    stage: 'ready',
    delivery: 0,
    bookmarks: [],
    dismissed: [],
    sound: { muted: false, music: 8, ambience: 15, effects: 40 },
    cash: 100,
    reputation: 0,
    done: [],
    hints: { C01: 0, C02: 0, C03: 0, C04: 0, C05: 0, C06: 0, C07: 0 },
    notes: '',
    owned: false,
    dusk: false,
    font: 15,
    attempts: 0,
    understood: false,
    archivist: { passed: 0, attempts: topics.map(() => 0) },
    active: null,
  }
}
export function pay(p: Profile, id: ContractId) {
  const job = contracts[p.done.length]
  if (!job || job.id !== id || id !== p.active) return p
  return {
    ...p,
    active: null,
    delivery: delays[p.done.length + 1] ?? 0,
    done: [...p.done, id],
    cash: p.cash + job.reward,
    reputation: p.reputation + job.reputation,
  }
}
export function buy(p: Profile) {
  return p.owned || p.cash < 120 ? p : { ...p, cash: p.cash - 120, owned: true, dusk: true }
}

import type { Profile } from './profile'
import { contracts } from '@/content/contracts'
export const stages = [
  'intro',
  'power',
  'packet',
  'focus',
  'command',
  'manual',
  'reference',
  'return',
  'ready',
] as const
export type Stage = (typeof stages)[number]
const events = [
  'finishIntro',
  'switch',
  'open',
  'focus',
  'verified',
  'manual',
  'reference',
  'focus',
] as const
export type Lesson = (typeof events)[number] | 'skip' | 'replay'
export function learn(profile: Profile, action: Lesson): Profile {
  const i = stages.indexOf(profile.stage)
  if (action === 'skip') return { ...profile, stage: 'ready' }
  if (action === 'replay') return { ...profile, stage: 'focus' }
  if (events[i] !== action) return profile
  return { ...profile, stage: stages[i + 1] }
}
export function rank(reputation: number) {
  return reputation >= 12
    ? 'Files engineer'
    : reputation >= 5
      ? 'Systems operator'
      : reputation >= 2
        ? 'Field operator'
        : 'Junior operator'
}
// A profile can have only one outstanding transmission. Positive values are
// remaining active seconds, -1 means unread, zero means already opened.
export const delays = [5, 10, 15, 6, 6, 6, 6]
export function advance(p: Profile, seconds = 1): Profile {
  if (p.stage !== 'ready' || p.delivery <= 0 || p.done.length >= contracts.length || seconds <= 0)
    return p
  return { ...p, delivery: seconds >= p.delivery ? -1 : p.delivery - seconds }
}

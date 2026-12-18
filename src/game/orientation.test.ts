import { test, expect } from 'vitest'
import { initial, pay, type Profile } from './profile'
import { learn, advance, delays } from './orientation'

test('only meaningful actions advance orientation, replay and skip retain the job', () => {
  let p: Profile = { ...initial(), stage: 'intro', delivery: delays[0] }
  expect(learn(p, 'verified')).toBe(p)
  for (const action of [
    'finishIntro',
    'switch',
    'open',
    'focus',
    'verified',
    'manual',
    'reference',
    'focus',
  ] as const) {
    expect(advance(p, 60)).toBe(p)
    p = learn(p, action)
  }
  expect(p.stage).toBe('ready')
  expect(learn(learn(p, 'replay'), 'skip')).toEqual(p)
})
test('persist active seconds and a single unread transmission, even on repeated ticks', () => {
  let p = advance({ ...initial(), delivery: delays[0] }, 4)
  expect(p.delivery).toBe(1)
  p = advance(structuredClone(p))
  expect(p.delivery).toBe(-1)
  expect(advance(p, 60)).toBe(p)
  expect(advance({ ...p, delivery: 0 }).delivery).toBe(0)
})
test('a repeated validation cannot restart the next job timer or pay again', () => {
  const paid = pay({ ...initial(), active: 'C01' }, 'C01')
  expect(paid.delivery).toBe(10)
  const saved = structuredClone(advance(paid, 7))
  expect(pay(saved, 'C01')).toBe(saved)
  expect(saved).toMatchObject({ cash: 140, reputation: 1, delivery: 3 })
  expect(pay({ ...saved, delivery: 0, active: 'C02' }, 'C02').delivery).toBe(15)
})

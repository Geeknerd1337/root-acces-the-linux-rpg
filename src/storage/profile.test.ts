import { it, expect } from 'vitest'
import { initial } from '@/game/profile'
import { decode } from './profile'
it('keeps existing three-job profiles ready for C04', () => {
  const legacy = {
    ...initial(),
    hints: { C01: 3, C02: 1, C03: 0 },
    done: ['C01', 'C02', 'C03'],
    cash: 160,
    reputation: 3,
    owned: true,
    notes: 'keep',
  }
  expect(decode(legacy)).toEqual({
    ...legacy,
    hints: { ...legacy.hints, C04: 0, C05: 0, C06: 0, C07: 0 },
  })
})
it('preserves C04 completion, notes and hints on upgrade', () => {
  const old = {
    ...initial(),
    hints: { C01: 1, C02: 0, C03: 0, C04: 4 },
    done: ['C01', 'C02', 'C03', 'C04'],
    cash: 280,
    reputation: 5,
    owned: true,
    notes: 'saved C',
  }
  expect(decode(old)).toEqual({ ...old, hints: { ...old.hints, C05: 0, C06: 0, C07: 0 } })
  expect(() => decode({ ...old, hints: { ...old.hints, C05: 5 } })).toThrow()
})
it('keeps paid C05 and its hints when offering the ledger job', () => {
  const old = {
    ...initial(),
    hints: { C01: 2, C02: 0, C03: 1, C04: 0, C05: 3 },
    done: ['C01', 'C02', 'C03', 'C04', 'C05'],
    cash: 430,
    reputation: 7,
    owned: true,
    notes: 'journal',
  }
  expect(decode(old)).toEqual({ ...old, hints: { ...old.hints, C06: 0, C07: 0 } })
  expect(() => decode({ ...old, hints: { ...old.hints, C06: -1 } })).toThrow()
})
it('opens C07 for existing six-job saves without granting assessment credit', () => {
  const old = {
    ...initial(),
    done: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'],
    hints: { C01: 1, C02: 0, C03: 0, C04: 3, C05: 0, C06: 2 },
    cash: 730,
    reputation: 9,
    understood: true,
  }
  const progressed = { ...old, archivist: { passed: 1, attempts: [2, 1, 0] } }
  expect(decode(progressed).archivist).toEqual(progressed.archivist)
  Reflect.deleteProperty(old, 'archivist')
  expect(decode(old)).toEqual({
    ...old,
    hints: { ...old.hints, C07: 0 },
    archivist: initial().archivist,
  })
  for (const archivist of [
    null,
    { passed: 3, attempts: [0, 0, 0] },
    { passed: 0, attempts: [1, 1, 0] },
    { passed: 1, attempts: [1] },
  ]) {
    expect(() => decode({ ...old, archivist })).toThrow()
  }
})
it('round trips v1 and rejects incompatible or damaged saves', () => {
  expect(decode(initial())).toEqual(initial())
  for (const value of [
    null,
    {},
    { ...initial(), done: ['C01', 'C01'] },
    { ...initial(), version: 2 },
    { ...initial(), notes: 3 },
    { ...initial(), cash: -1 },
  ]) {
    expect(() => decode(value)).toThrow()
  }
})

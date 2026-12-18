import { expect, it } from 'vitest'
import { buy, initial, pay } from './profile'

it('only pays the current accepted job and never pays it again', () => {
  const p = initial()
  expect(pay(p, 'C01')).toBe(p)
  const paid = pay({ ...p, active: 'C01' }, 'C01')
  expect(paid).toMatchObject({ cash: 140, reputation: 1, done: ['C01'] })
  expect(pay(paid, 'C01')).toBe(paid)
  expect(pay({ ...p, active: 'C03' }, 'C03').cash).toBe(100)
})
it('pays C04 once and preserves the three earlier rewards', () => {
  const paid = pay(
    { ...initial(), active: 'C04', cash: 280, reputation: 3, done: ['C01', 'C02', 'C03'] },
    'C04',
  )
  expect(paid).toMatchObject({
    cash: 400,
    reputation: 5,
    active: null,
    done: ['C01', 'C02', 'C03', 'C04'],
  })
  expect(pay(paid, 'C04')).toBe(paid)
})
it('pays the live logger repair only once', () => {
  const p = pay(
    { ...initial(), done: ['C01', 'C02', 'C03', 'C04'], cash: 400, reputation: 5, active: 'C05' },
    'C05',
  )
  expect(p).toMatchObject({
    cash: 550,
    reputation: 7,
    active: null,
    done: ['C01', 'C02', 'C03', 'C04', 'C05'],
  })
  expect(pay(p, 'C05')).toBe(p)
})
it('pays C06 once after the five earlier jobs', () => {
  const paid = pay(
    {
      ...initial(),
      active: 'C06',
      cash: 550,
      reputation: 7,
      done: ['C01', 'C02', 'C03', 'C04', 'C05'],
    },
    'C06',
  )
  expect(paid).toMatchObject({
    cash: 730,
    reputation: 9,
    active: null,
    done: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'],
  })
  expect(pay(paid, 'C06')).toBe(paid)
})
it('requires funds and sells one license only', () => {
  const p = initial()
  expect(buy(p)).toBe(p)
  const purchased = buy({ ...p, cash: 280 })
  expect(purchased.cash).toBe(160)
  expect(buy(purchased)).toBe(purchased)
})

import { it, expect } from 'vitest'
import { grade, question } from './archivist'
import { initial, pay } from './profile'

it('rotates each missed topic, keeps earlier passes and records attempts per topic', () => {
  let exam = initial().archivist
  expect(grade(exam, ' ')).toBeUndefined()
  for (const response of [' r ', '0755', '18']) {
    const before = question(exam)
    const miss = grade(exam, '?')!
    expect(miss.correct).toBe(false)
    expect(miss.next.passed).toBe(exam.passed)
    exam = miss.next
    expect(question(exam)).not.toEqual(before)
    const retry = grade(exam, response)!
    expect(retry.correct).toBe(true)
    exam = retry.next
  }
  expect(exam).toEqual({ passed: 3, attempts: [2, 2, 2] })
  expect(grade(exam, '18')).toBeUndefined()
})

it('awards the final payment once without granting knowledge credit', () => {
  const p = pay(
    {
      ...initial(),
      active: 'C07',
      cash: 730,
      reputation: 9,
      done: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'],
    },
    'C07',
  )
  expect(p).toMatchObject({
    cash: 1000,
    reputation: 12,
    active: null,
    archivist: initial().archivist,
  })
  expect(pay(p, 'C07')).toBe(p)
})

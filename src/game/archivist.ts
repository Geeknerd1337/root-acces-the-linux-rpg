import { topics } from '@/content/archivist'

export interface Exam {
  passed: number
  attempts: number[]
}

export function question(exam: Exam) {
  const topic = topics[exam.passed]
  if (!topic) return
  return topic.variants[exam.attempts[exam.passed] % topic.variants.length]
}

export function grade(exam: Exam, input: string) {
  const q = question(exam)
  if (!q || !input.trim()) return
  const correct = input.trim().toUpperCase() === q.answer
  const attempts = [...exam.attempts]
  attempts[exam.passed]++
  return {
    next: { passed: exam.passed + Number(correct), attempts },
    correct,
    feedback: (correct ? 'Correct. ' : 'Try another scenario. ') + q.reason,
  }
}

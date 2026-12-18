import { useState } from 'react'
import { useStore } from 'zustand'
import { Award, FileCheck2, ArrowLeft } from 'lucide-react'
import { topics } from '@/content/archivist'
import { question } from '@/game/archivist'
import type { Game } from '@/game/session'
import s from './ArchivistExam.module.css'

export function ArchivistExam({ game, back }: { game: Game; back: () => void }) {
  const { archivist: exam, done } = useStore(game.store).profile
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const q = question(exam)
  const certified = !q && done.includes('C07')
  return (
    <>
      <h2>{certified ? <Award /> : <FileCheck2 />} The Archivist</h2>
      {q && (
        <p>Try these predictions without the handbook. Your answers have no effect on payment.</p>
      )}
      {feedback && <p role="status">{feedback}</p>}
      {!q ? (
        <section className={s.record}>
          <strong className="label">
            {certified ? 'Archivist certified' : 'Knowledge check passed'}
          </strong>
          {topics.map(({ title }, i) => (
            <div key={title}>
              <span>{title}</span>
              <b>{exam.attempts[i] === 1 ? 'First try' : exam.attempts[i] + ' tries'}</b>
            </div>
          ))}
          <p>
            {certified
              ? 'C07 backup verified in Linux. All three predictions passed.'
              : 'Complete C07 in Linux to earn the certificate.'}
          </p>
        </section>
      ) : feedback ? (
        <button className="primary" onClick={() => setFeedback('')}>
          Next scenario
        </button>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const result = game.answerArchive(answer)
            if (result) {
              setFeedback(result.feedback)
              setAnswer('')
            }
          }}
        >
          <b className="label">
            {exam.passed + 1} / {topics.length} · {topics[exam.passed].title}
          </b>
          <p id="scenario">{q.prompt}</p>
          <label>
            Your answer
            <input
              className={s.answer}
              aria-describedby="scenario"
              autoComplete="off"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <button className="primary" disabled={!answer.trim()}>
            Check answer
          </button>
        </form>
      )}
      <button className="option" onClick={back}>
        <ArrowLeft /> Shell redirection
      </button>
    </>
  )
}

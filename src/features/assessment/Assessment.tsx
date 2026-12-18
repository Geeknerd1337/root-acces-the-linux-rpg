import { useState } from 'react'
import { useStore } from 'zustand'
import type { Game } from '@/game/session'
import { questions } from '@/content/assessment'
import { ArchivistExam } from './ArchivistExam'

export function Assessment({ game, startArchive }: { game: Game; startArchive: boolean }) {
  const [archive, setArchive] = useState(startArchive)
  const { attempts, understood } = useStore(game.store).profile
  const [feedback, setFeedback] = useState('')
  const q = questions[attempts % questions.length]
  if (archive) return <ArchivistExam game={game} back={() => setArchive(false)} />
  return (
    <>
      <h2>Knowledge check</h2>
      <p>Shell redirection · Try without the handbook. This check is separate from your pay.</p>
      {understood && (
        <strong>
          Understood · {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
        </strong>
      )}
      {feedback ? (
        <>
          <p role="status">{feedback}</p>
          {!understood && (
            <button className="primary" onClick={() => setFeedback('')}>
              Try a different question
            </button>
          )}
        </>
      ) : (
        !understood && (
          <>
            <p>{q.prompt}</p>
            {q.choices.map((c, i) => (
              <button
                className="option"
                key={c}
                onClick={() => {
                  game.answer(i === q.answer)
                  setFeedback((i === q.answer ? 'Correct. ' : 'Not quite. ') + q.reason)
                }}
              >
                {c}
              </button>
            ))}
          </>
        )
      )}
      <button className="option mt-5" onClick={() => setArchive(true)}>
        Archivist assessment
      </button>
    </>
  )
}

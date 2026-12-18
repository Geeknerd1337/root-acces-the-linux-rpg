import { Award, Terminal, FileCheck, GitBranch } from 'lucide-react'
import { topics } from '@/content/archivist'
import type { Profile } from '@/game/profile'
import { rank } from '@/game/orientation'
import s from './Career.module.css'
export function Career({
  p,
  name,
  open,
}: {
  p: Profile
  name: string
  open: (view: string) => void
}) {
  const certified = p.done.includes('C07') && p.archivist.passed === topics.length
  return (
    <>
      <h2>
        <GitBranch />
        {name}
      </h2>
      <p>
        {rank(p.reputation)} · {p.reputation} REP
      </p>
      <div className={s.map}>
        <div>
          <Terminal /> Shell access
        </div>
        <div className={s.branch}>
          <button onClick={() => open('Assessment')}>
            Redirection
            <br />
            {p.understood ? 'Passed' : 'Take check'}
          </button>
          <div>
            <FileCheck />
            Contracts
            <br />
            {p.done.length} / 7
          </div>
        </div>
        <button onClick={() => open('Archivist assessment')}>
          <Award />
          Archivist
          <br />
          {certified ? 'Certified' : p.archivist.passed + ' / 3 checks'}
        </button>
      </div>
      <p>
        Certification requires the Archivist contract and all three predictions. Hints and retries
        are free.
      </p>
    </>
  )
}

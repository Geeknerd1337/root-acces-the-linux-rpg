import { useState } from 'react'
import { ChevronRight, NotebookPen } from 'lucide-react'
import { articles, search } from '@/content/handbook'
import s from './Handbook.module.css'
export function Handbook({
  entry,
  notes,
  save,
}: {
  entry: string
  notes: string
  save: (notes: string) => void
}) {
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(entry)
  const article = articles.find((a) => a.id === current)
  const matches = search(query)
  return (
    <div className={s.manual}>
      <h1>Operator’s handbook</h1>
      <input
        type="search"
        aria-label="Search handbook"
        placeholder="Search commands, topics…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setCurrent('')
        }}
      />
      {current ? (
        <>
          <button onClick={() => setCurrent('')}>← Back to index</button>
          {article ? (
            <article>
              <h2>{article.title}</h2>
              {article.body}
            </article>
          ) : (
            <textarea
              aria-label="Notebook"
              maxLength={20000}
              value={notes}
              onChange={(e) => save(e.target.value)}
              placeholder="Your private notes…"
            />
          )}
        </>
      ) : (
        <>
          {matches.map((a) => (
            <button key={a.id} onClick={() => setCurrent(a.id)}>
              {a.title}
              <ChevronRight />
            </button>
          ))}
          {!matches.length && <p>No entries found.</p>}
          <button onClick={() => setCurrent('notes')}>
            Notebook
            <NotebookPen />
          </button>
        </>
      )}
    </div>
  )
}

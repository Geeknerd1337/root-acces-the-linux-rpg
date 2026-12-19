import { useEffect, useState } from 'react'
import { Bookmark, Move, X, ChevronLeft, ChevronRight, CornerDownLeft, Search } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { pageTurn, placeBook } from '@/shared/motion'
import { audio } from '@/shared/audio'
import { articles, search } from '@/content/handbook'
import { Lab } from './Lab'
import { WorkstationPlate, PathPlate } from './Plate'
import { useBookPosition } from './useBookPosition'
import s from './Handbook.module.css'

interface Props {
  physical?: boolean
  remember?: (id: string) => void
  entry: string
  notes: string
  save: (text: string) => void
  bookmarks: string[]
  mark: (id: string) => void
  visit: () => void
  replay?: () => void
  close: () => void
}
const folio = (n: number) => String(n).padStart(2, '0')
const sections = ['Shell operations', 'Files & access', 'C programming', 'System recovery']
function chapter(i: number) {
  return i < 4 ? 0 : i < 6 ? 1 : i < 13 ? 2 : 3
}
export function Handbook({
  entry,
  physical,
  remember,
  notes,
  save,
  bookmarks,
  mark,
  visit,
  replay,
  close,
}: Props) {
  const { book, x, y, drag, nudge, reset } = useBookPosition()
  useEffect(() => {
    if (physical) book.current?.focus({ preventScroll: true })
  }, [physical, book])
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(entry || 'cover')
  const [direction, turn] = useState(1)
  const index = articles.findIndex((a) => a.id === current),
    article = articles[index]
  const cover = current === 'cover',
    starred = current === 'bookmarks'
  const matches = search(query).filter((a) => !starred || bookmarks.includes(a.id))
  function open(id: string) {
    const next = articles.findIndex((a) => a.id === id)
    if (id !== current) {
      audio.play('page')
      // A control on a turning leaf will be removed. Keep keyboard navigation in the book.
      if (document.activeElement?.closest('.' + s.leaf))
        book.current?.focus({ preventScroll: true })
    }
    turn(id === 'cover' || (!cover && next < index) ? -1 : 1)
    remember?.(id)
    setCurrent(id)
    if (next >= 0) visit()
    else setQuery('')
  }
  function flip(by: number) {
    if (cover) {
      if (by > 0) open('contents')
      return
    }
    if (index < 0) open(by > 0 ? articles[0].id : 'cover')
    else if (index + by < 0) open('contents')
    else if (articles[index + by]) open(articles[index + by].id)
  }
  return (
    <motion.aside
      ref={book}
      tabIndex={-1}
      aria-label="Operator’s handbook"
      className={s.book}
      style={{ x, y }}
      {...placeBook}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          close()
          return
        }
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
        if (e.key === 'PageDown' || e.key === 'PageUp') {
          e.preventDefault()
          flip(e.key === 'PageDown' ? 1 : -1)
        }
      }}
    >
      <div className={s.binding} {...drag} aria-hidden="true" />
      <header className={s.strip}>
        <button
          {...drag}
          onKeyDown={nudge}
          className={s.grip}
          aria-label="Move handbook"
          title="Drag or use arrow keys. Home returns to the desk."
        >
          <Move /> ATLAS · FM 40–01
        </button>
        <button aria-label="Return handbook to desk" title="Return to desk" onClick={reset}>
          <CornerDownLeft />
        </button>
        <button aria-label="Put handbook away" title="Put away (Esc)" onClick={close}>
          <X />
        </button>
      </header>
      <div className={s.leaves}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div key={current} className={s.leaf} custom={direction} {...pageTurn}>
            {cover ? (
              <div className={s.cover}>
                <div>
                  <b>ATLAS COMPUTING SYSTEMS</b>
                  <small>TECHNICAL PUBLICATIONS DIVISION</small>
                </div>
                <h1>
                  Operator’s
                  <br />
                  Handbook
                </h1>
                <h2>UNIX WORKSTATION SERIES 4000</h2>
                <div className={s.plate} {...drag}>
                  <WorkstationPlate />
                </div>
                <div className={s.issue}>
                  <span>
                    FIELD EDITION
                    <br />
                    December 1999
                  </span>
                  <strong>VOL. 01</strong>
                </div>
                <button className={s.read} onClick={() => open('contents')}>
                  Open handbook <ChevronRight />
                </button>
              </div>
            ) : current === 'notes' ? (
              <label className={s.notes}>
                Operator’s notebook
                <textarea
                  aria-label="Notebook"
                  maxLength={20000}
                  value={notes}
                  onChange={(e) => save(e.target.value)}
                  placeholder="Write a note…"
                />
              </label>
            ) : article ? (
              <article className={s.article}>
                <div className={s.running}>
                  <b>
                    {folio(chapter(index) + 1)} / {sections[chapter(index)]}
                  </b>
                  <button
                    aria-label="Bookmark page"
                    aria-pressed={bookmarks.includes(current)}
                    onClick={() => mark(current)}
                  >
                    <Bookmark fill={bookmarks.includes(current) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h2>{article.title}</h2>
                {article.body
                  .split('\n\n')
                  .map((text, i) =>
                    text.includes('\n') ? <pre key={i}>{text}</pre> : <p key={i}>{text}</p>,
                  )}
                {current === 'paths' && <PathPlate />}
                {['access', 'descriptors', 'offsets'].includes(current) && (
                  <Lab permissions={current === 'access'} />
                )}
              </article>
            ) : (
              <div className={s.contents}>
                <h2>{starred ? 'Marked pages' : 'Table of contents'}</h2>
                <label className={s.search}>
                  <Search />
                  <input
                    type="search"
                    aria-label="Search handbook"
                    placeholder="Search commands, topics…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                {matches.map((a, i) => {
                  const n = articles.indexOf(a)
                  return (
                    <div key={a.id}>
                      {(!i || chapter(articles.indexOf(matches[i - 1])) !== chapter(n)) && (
                        <h3>
                          {folio(chapter(n) + 1)} &nbsp;{sections[chapter(n)]}
                        </h3>
                      )}
                      <button aria-label={a.title} className={s.row} onClick={() => open(a.id)}>
                        {a.title}
                        <i />
                        {bookmarks.includes(a.id) && <Bookmark />}
                        {folio(n + 1)}
                      </button>
                    </div>
                  )
                })}
                {!matches.length && (
                  <p>{starred ? 'Use the bookmark on any reference page.' : 'No entries found.'}</p>
                )}
                {replay && (
                  <button className={s.replay} onClick={replay}>
                    Replay terminal tutorial
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {!cover && (
        <footer className={s.turns}>
          <button onClick={() => flip(-1)} aria-label="Previous page">
            <ChevronLeft /> Prev
          </button>
          <motion.span
            className={s.folio}
            aria-live="polite"
            title="Drag the page number left or right to turn"
            onPanEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 32 && Math.abs(info.offset.x) > Math.abs(info.offset.y))
                flip(info.offset.x < 0 ? 1 : -1)
            }}
          >
            {article
              ? '— ' + folio(index + 1) + ' / ' + articles.length + ' —'
              : current === 'notes'
                ? 'Notes'
                : 'Index'}
          </motion.span>
          <button
            onClick={() => flip(1)}
            disabled={index === articles.length - 1}
            aria-label="Next page"
          >
            Next <ChevronRight />
          </button>
        </footer>
      )}
      <nav className={s.tabs} aria-label="Handbook sections">
        {Object.entries({
          cover: 'Cover',
          contents: 'Index',
          bookmarks: 'Bookmarks',
          notes: 'Notebook',
        }).map(([id, label]) => (
          <button key={id} aria-pressed={current === id} onClick={() => open(id)}>
            {label}
          </button>
        ))}
      </nav>
    </motion.aside>
  )
}

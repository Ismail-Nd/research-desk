import { useMemo, useState } from 'react'
import { QuoteUpIcon, ViewIcon, Copy01Icon } from '@hugeicons/core-free-icons'
import type { DiscoverPaper, HighlightCategory, Reference, StoredReading } from '../types'
import { HIGHLIGHT_CATEGORIES } from '../types'
import { extractHighlights } from '../lib/highlights'
import Icon from './Icon'

interface Props {
  highlights: Record<string, StoredReading>
  onCite: (ref: Reference) => void
  onOpen: (paper: DiscoverPaper) => void
}

interface Row {
  key: string
  text: string
  category: HighlightCategory | null
  paper: DiscoverPaper
}

const catMap = Object.fromEntries(HIGHLIGHT_CATEGORIES.map((c) => [c.id, c]))

function paperToRef(p: DiscoverPaper): Reference {
  return {
    id: crypto.randomUUID(),
    authors: p.authors,
    year: String(p.year),
    title: p.title,
    source: p.venue,
    url: p.url
  }
}

export default function HighlightsView({ highlights, onCite, onOpen }: Props): JSX.Element {
  const [filter, setFilter] = useState<HighlightCategory | 'all'>('all')
  const [q, setQ] = useState('')

  const rows: Row[] = useMemo(() => {
    const out: Row[] = []
    Object.values(highlights).forEach((reading) => {
      extractHighlights(reading.html).forEach((h) =>
        out.push({ key: reading.paper.id + h.key, text: h.text, category: h.category, paper: reading.paper })
      )
    })
    return out
  }, [highlights])

  const filtered = rows.filter(
    (r) =>
      (filter === 'all' || r.category === filter) &&
      (r.text.toLowerCase().includes(q.toLowerCase()) ||
        r.paper.title.toLowerCase().includes(q.toLowerCase()))
  )

  const countFor = (id: HighlightCategory): number => rows.filter((r) => r.category === id).length

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-wide px-8 py-12">
        <p className="text-sm text-faint">Your research notes</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-txt">Highlights</h1>
        <p className="mt-2 text-mut">
          Every passage you highlight while reading collects here. Cite its source into a paper, or
          reopen the paper to see it in context.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search highlights…"
            className="w-full max-w-sm rounded-lg border border-line bg-panel px-3.5 py-2.5 text-sm text-txt outline-none transition placeholder:text-faint focus:border-txt/40"
          />
          <div className="flex flex-wrap gap-1 rounded-lg border border-line p-1">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                filter === 'all' ? 'bg-accent text-bg' : 'text-mut hover:text-txt'
              }`}
            >
              All ({rows.length})
            </button>
            {HIGHLIGHT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setFilter(c.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  filter === c.id ? 'bg-accent text-bg' : 'text-mut hover:text-txt'
                }`}
              >
                <span className="h-3 w-3 rounded-sm" style={{ background: c.color }} aria-hidden />
                {c.label} ({countFor(c.id)})
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-20 text-center">
            <p className="text-lg font-medium text-txt">No highlights yet</p>
            <p className="mt-1 text-sm text-mut">
              Open a paper in Discover, select any passage, and tag it with a colour. It will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-7 space-y-3">
            {filtered.map((r) => {
              const cat = r.category ? catMap[r.category] : null
              return (
                <article key={r.key} className="rounded-xl border border-line bg-panel p-5">
                  <div className="flex gap-3">
                    <span
                      className="mt-1.5 h-4 w-1.5 shrink-0 rounded-full"
                      style={{ background: cat?.color || 'rgb(var(--c-line))' }}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      {cat && <p className="mb-1 text-xs font-medium text-faint">{cat.label}</p>}
                      <p className="font-display text-[17px] leading-relaxed text-txt">“{r.text}”</p>
                      <p className="mt-2.5 text-sm text-mut">
                        {r.paper.authors.join(', ')} · <span className="italic">{r.paper.title}</span> ·{' '}
                        {r.paper.venue} {r.paper.year}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          onClick={() => onCite(paperToRef(r.paper))}
                          className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-bg transition hover:opacity-90"
                        >
                          <Icon icon={QuoteUpIcon} size={15} /> Cite source
                        </button>
                        <button
                          onClick={() => navigator.clipboard?.writeText(`“${r.text}” (${r.paper.authors[0] || ''}, ${r.paper.year})`)}
                          className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2"
                        >
                          <Icon icon={Copy01Icon} size={15} /> Copy quote
                        </button>
                        <button
                          onClick={() => onOpen(r.paper)}
                          className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2"
                        >
                          <Icon icon={ViewIcon} size={15} /> Open paper
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

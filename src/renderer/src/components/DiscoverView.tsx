import { useEffect, useState } from 'react'
import { ViewIcon, QuoteUpIcon } from '@hugeicons/core-free-icons'
import type { DiscoverPaper, Reference, Researcher } from '../types'
import { fetchDiscover, registerView, type SortKey } from '../lib/supabase'
import Icon from './Icon'

interface Props {
  onCite: (ref: Reference) => void
  onOpen: (paper: DiscoverPaper, researcher?: Researcher) => void
}

const sortTabs: { key: SortKey; label: string }[] = [
  { key: 'views', label: 'Most viewed' },
  { key: 'citations', label: 'Most cited' },
  { key: 'followers', label: 'Most followed researcher' },
  { key: 'recent', label: 'Most recent' }
]

function fmt(n: number): string {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n)
}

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

export default function DiscoverView({ onCite, onOpen }: Props): JSX.Element {
  const [sort, setSort] = useState<SortKey>('views')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [papers, setPapers] = useState<DiscoverPaper[]>([])
  const [researchers, setResearchers] = useState<Record<string, Researcher>>({})
  const [source, setSource] = useState<'cloud' | 'sample'>('sample')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchDiscover({ search: debounced, sort }).then((res) => {
      if (cancelled) return
      setPapers(res.papers)
      setResearchers(res.researchers)
      setSource(res.source)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [debounced, sort])

  const open = (p: DiscoverPaper): void => {
    registerView(p.id)
    onOpen(p, researchers[p.researcherId])
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-wide px-8 py-12">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-faint">Explore the community</p>
            <h1 className="mt-1 font-display text-4xl font-bold text-txt">Discover research</h1>
            <p className="mt-2 text-mut">Open a paper to read and highlight it, or cite it in your work.</p>
          </div>
          <span className="shrink-0 rounded-full border border-line px-3 py-1 text-xs font-medium text-mut">
            {source === 'cloud' ? 'Live data' : 'Sample data · connect cloud in Settings'}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search papers, authors, topics…"
            className="w-full max-w-md rounded-lg border border-line bg-panel px-3.5 py-2.5 text-sm text-txt outline-none transition placeholder:text-faint focus:border-txt/40"
          />
          <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-panel p-1">
            {sortTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSort(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  sort === tab.key ? 'bg-accent text-bg' : 'text-mut hover:text-txt'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7">
          {loading ? (
            <p className="py-16 text-center text-sm text-faint">Loading…</p>
          ) : papers.length === 0 ? (
            <p className="py-16 text-center text-mut">No papers found for “{debounced}”.</p>
          ) : (
            <div className="space-y-3">
              {papers.map((p, idx) => {
                const r = researchers[p.researcherId]
                return (
                  <article
                    key={p.id}
                    className="card-hover cursor-pointer rounded-xl border border-line bg-panel p-5 hover:border-txt/30"
                    onClick={() => open(p)}
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-1 w-6 shrink-0 text-right text-sm font-semibold text-faint">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-lg font-semibold text-txt">{p.title}</h3>
                        <p className="mt-1 text-sm text-faint">
                          {p.authors.join(', ')} · {p.venue} · {p.year}
                        </p>
                        <p className="mt-2.5 line-clamp-2 text-sm text-mut">{p.abstract}</p>
                        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
                            {fmt(p.views)} views
                          </span>
                          <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
                            {fmt(p.citations)} citations
                          </span>
                          {r && (
                            <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
                              {fmt(r.followers)} followers · {r.name}
                            </span>
                          )}
                          {p.tags.slice(0, 3).map((t) => (
                            <span key={t} className="rounded-full bg-panel2 px-2.5 py-0.5 text-mut">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => open(p)}
                          className="flex items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-bg transition hover:opacity-90"
                        >
                          <Icon icon={ViewIcon} size={16} /> Read
                        </button>
                        <button
                          onClick={() => onCite(paperToRef(p))}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2"
                        >
                          <Icon icon={QuoteUpIcon} size={16} /> Cite
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

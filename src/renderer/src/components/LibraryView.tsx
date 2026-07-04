import { useState } from 'react'
import { Add01Icon, Delete02Icon, Tick02Icon, Task01Icon, File01Icon } from '@hugeicons/core-free-icons'
import type { Paper } from '../types'
import Icon from './Icon'

interface Props {
  papers: Paper[]
  onOpen: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
}

function preview(html: string): string {
  const text = new DOMParser().parseFromString(html, 'text/html').body.textContent || ''
  return text.replace(/\s+/g, ' ').trim().slice(0, 160)
}

function timeAgo(ts: number): string {
  const d = Math.floor((Date.now() - ts) / 1000)
  if (d < 60) return 'just now'
  if (d < 3600) return `${Math.floor(d / 60)}m ago`
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`
  return new Date(ts).toLocaleDateString()
}

type Filter = 'all' | 'draft' | 'published'

export default function LibraryView({ papers, onOpen, onNew, onDelete }: Props): JSX.Element {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const filtered = papers.filter(
    (p) =>
      p.title.toLowerCase().includes(q.toLowerCase()) &&
      (filter === 'all' || p.status === filter)
  )

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-wide px-8 py-12">
        <p className="text-sm text-faint">Your workspace</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-txt">My Papers</h1>
        <p className="mt-2 text-mut">Drafts and published papers, saved on this PC.</p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your papers…"
            className="w-full max-w-sm rounded-lg border border-line bg-panel px-3.5 py-2.5 text-sm text-txt outline-none transition placeholder:text-faint focus:border-txt/40"
          />
          <div className="flex gap-1 rounded-lg border border-line p-1">
            {(['all', 'draft', 'published'] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                  filter === f ? 'bg-accent text-bg' : 'text-mut hover:text-txt'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={onNew}
            className="ml-auto flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition hover:opacity-90"
          >
            <Icon icon={Add01Icon} size={17} strokeWidth={2} /> New paper
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-24 flex flex-col items-center text-center">
            <Icon icon={File01Icon} size={44} className="text-faint" />
            <p className="mt-4 text-lg font-medium text-txt">No papers here yet</p>
            <p className="text-sm text-mut">Start writing your first research paper.</p>
            <button
              onClick={onNew}
              className="mt-5 flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-bg hover:opacity-90"
            >
              <Icon icon={Add01Icon} size={16} strokeWidth={2} /> New paper
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const published = p.status === 'published'
              return (
                <div
                  key={p.id}
                  className="card-hover group relative cursor-pointer rounded-xl border border-line bg-panel p-5 hover:border-txt/30"
                  onClick={() => onOpen(p.id)}
                >
                  <span
                    className={`mb-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      published ? 'bg-accent text-bg' : 'border border-line text-mut'
                    }`}
                  >
                    <Icon icon={published ? Tick02Icon : Task01Icon} size={12} />
                    {published ? 'Published' : 'Draft'}
                  </span>
                  <h3 className="line-clamp-2 font-display text-base font-semibold text-txt">
                    {p.title || 'Untitled'}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-mut">
                    {preview(p.content) || 'Empty document'}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-faint">
                    <span>Updated {timeAgo(p.updatedAt)}</span>
                    <span>{p.references.length} refs</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm(`Delete "${p.title}"? This cannot be undone.`)) onDelete(p.id)
                    }}
                    className="absolute right-3 top-3 hidden rounded-md p-1.5 text-faint transition hover:bg-panel2 hover:text-txt group-hover:block"
                    title="Delete"
                  >
                    <Icon icon={Delete02Icon} size={16} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

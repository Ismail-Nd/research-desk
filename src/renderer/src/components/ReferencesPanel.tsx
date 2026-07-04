import { useState } from 'react'
import type { CitationStyle, Reference } from '../types'
import { formatReference } from '../lib/citations'

interface Props {
  references: Reference[]
  citationStyle: CitationStyle
  onChange: (refs: Reference[]) => void
  onInsert: (ref: Reference) => void
}

function emptyRef(): Reference {
  return { id: crypto.randomUUID(), authors: [], year: '', title: '', source: '' }
}

export default function ReferencesPanel({
  references,
  citationStyle,
  onChange,
  onInsert
}: Props): JSX.Element {
  const [draft, setDraft] = useState<Reference | null>(null)

  const save = (): void => {
    if (!draft) return
    const exists = references.some((r) => r.id === draft.id)
    onChange(exists ? references.map((r) => (r.id === draft.id ? draft : r)) : [...references, draft])
    setDraft(null)
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-txt">References</h3>
          <p className="text-[11px] text-faint">
            {citationStyle} style · {references.length} entries
          </p>
        </div>
        <button
          onClick={() => setDraft(emptyRef())}
          className="rounded-md bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent transition hover:bg-accent/25"
        >
          + Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {draft && (
          <div className="mb-4 rounded-lg border border-accent/30 bg-accent/5 p-3">
            <Field
              label="Authors (semicolon separated, e.g. Smith, J.; Doe, A.)"
              value={draft.authors.join('; ')}
              onChange={(v) =>
                setDraft({ ...draft, authors: v.split(';').map((s) => s.trim()).filter(Boolean) })
              }
            />
            <Field label="Year" value={draft.year} onChange={(v) => setDraft({ ...draft, year: v })} />
            <Field label="Title" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
            <Field
              label="Source (journal/publisher)"
              value={draft.source}
              onChange={(v) => setDraft({ ...draft, source: v })}
            />
            <Field
              label="DOI (optional)"
              value={draft.doi || ''}
              onChange={(v) => setDraft({ ...draft, doi: v })}
            />
            <Field
              label="URL (optional)"
              value={draft.url || ''}
              onChange={(v) => setDraft({ ...draft, url: v })}
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={save}
                className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-bg transition hover:opacity-90"
              >
                Save
              </button>
              <button
                onClick={() => setDraft(null)}
                className="rounded-md px-3 py-1 text-xs text-mut hover:text-txt"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {references.length === 0 && !draft && (
          <p className="mt-6 text-center text-xs text-faint">
            No references yet. Add one, or cite a paper from Discover.
          </p>
        )}

        <ol className="space-y-2">
          {references.map((ref, i) => (
            <li key={ref.id} className="group rounded-lg border border-line p-2.5 text-xs">
              <p className="leading-snug text-mut">
                <span className="mr-1 text-faint">[{i + 1}]</span>
                {formatReference(ref, citationStyle)}
              </p>
              <div className="mt-1.5 flex gap-3 opacity-0 transition group-hover:opacity-100">
                <button onClick={() => onInsert(ref)} className="text-accent hover:underline">
                  Insert citation
                </button>
                <button onClick={() => setDraft(ref)} className="text-mut hover:text-txt">
                  Edit
                </button>
                <button
                  onClick={() => onChange(references.filter((r) => r.id !== ref.id))}
                  className="text-mut hover:text-txt hover:underline"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  )
}

function Field({
  label,
  value,
  onChange
}: {
  label: string
  value: string
  onChange: (v: string) => void
}): JSX.Element {
  return (
    <label className="mb-2 block">
      <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-faint">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-line bg-bg px-2 py-1 text-xs text-txt outline-none focus:border-accent/60"
      />
    </label>
  )
}

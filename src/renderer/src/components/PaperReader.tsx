import { useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import { ArrowLeft01Icon, QuoteUpIcon, LinkSquare02Icon, RemoveCircleIcon } from '@hugeicons/core-free-icons'
import type { DiscoverPaper, Reference, Researcher } from '../types'
import { HIGHLIGHT_CATEGORIES } from '../types'
import Icon from './Icon'

interface Props {
  paper: DiscoverPaper
  researcher?: Researcher
  savedHtml?: string
  onBack: () => void
  onCite: (ref: Reference) => void
  onSaveHtml: (html: string) => void
}

const CATEGORY_COLOR: Record<string, string> = Object.fromEntries(
  HIGHLIGHT_CATEGORIES.map((c) => [c.id, c.color])
)

function fmt(n: number): string {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n)
}

export default function PaperReader({
  paper,
  researcher,
  savedHtml,
  onBack,
  onCite,
  onSaveHtml
}: Props): JSX.Element {
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  const initial =
    savedHtml ||
    `<p>${paper.abstract}</p><p></p><p><em>Highlight any passage above and tag it with a colour below. Your highlights are saved on this PC.</em></p>`

  const editor = useEditor({
    extensions: [StarterKit, Highlight.configure({ multicolor: true })],
    content: initial,
    onUpdate: ({ editor }) => {
      clearTimeout(saveTimer.current)
      const html = editor.getHTML()
      saveTimer.current = setTimeout(() => onSaveHtml(html), 400)
    }
  })

  useEffect(() => () => clearTimeout(saveTimer.current), [])

  const applyHighlight = (cat: string): void => {
    editor?.chain().focus().toggleHighlight({ color: CATEGORY_COLOR[cat] }).run()
  }

  const toRef = (): Reference => ({
    id: crypto.randomUUID(),
    authors: paper.authors,
    year: String(paper.year),
    title: paper.title,
    source: paper.venue,
    url: paper.url
  })

  return (
    <div className="flex h-full flex-col">
      {/* highlight toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-mut transition hover:text-txt"
        >
          <Icon icon={ArrowLeft01Icon} size={16} /> Discover
        </button>
        <span className="mx-1 h-5 w-px bg-line" />
        <span className="text-xs text-faint">Highlight as:</span>
        {HIGHLIGHT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => applyHighlight(c.id)}
            className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs text-txt transition hover:bg-panel2"
          >
            <span
              className="h-3 w-3 rounded-sm"
              style={{ background: CATEGORY_COLOR[c.id] }}
              aria-hidden
            />
            {c.label}
          </button>
        ))}
        <button
          onClick={() => editor?.chain().focus().unsetHighlight().run()}
          className="ml-1 flex items-center gap-1 rounded-md px-2 py-1 text-xs text-mut transition hover:text-txt"
          title="Remove highlight from selection"
        >
          <Icon icon={RemoveCircleIcon} size={15} /> Clear
        </button>

        <div className="ml-auto flex items-center gap-2">
          {paper.url && (
            <button
              onClick={() => window.api.openExternal(paper.url!)}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2"
            >
              <Icon icon={LinkSquare02Icon} size={16} /> Open original
            </button>
          )}
          <button
            onClick={() => onCite(toRef())}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-bg transition hover:opacity-90"
          >
            <Icon icon={QuoteUpIcon} size={16} /> Cite this
          </button>
        </div>
      </div>

      {/* body */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-read px-6 py-10">
          <p className="text-sm text-faint">
            {paper.venue} · {paper.year}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-txt">{paper.title}</h1>
          <p className="mt-3 text-sm text-mut">{paper.authors.join(', ')}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
              {fmt(paper.views)} views
            </span>
            <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
              {fmt(paper.citations)} citations
            </span>
            {researcher && (
              <span className="rounded-full border border-line px-2.5 py-0.5 text-mut">
                {fmt(researcher.followers)} followers · {researcher.name}
              </span>
            )}
            {paper.tags.map((t) => (
              <span key={t} className="rounded-full bg-panel2 px-2.5 py-0.5 text-mut">
                #{t}
              </span>
            ))}
          </div>

          <hr className="my-6 border-line" />

          <h2 className="mb-2 font-display text-lg font-semibold text-txt">Abstract</h2>
          <EditorContent editor={editor} className="paper-prose" />
        </div>
      </div>
    </div>
  )
}

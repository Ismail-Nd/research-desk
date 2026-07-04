import { useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import Highlight from '@tiptap/extension-highlight'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import {
  ArrowLeft01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  SourceCodeIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  QuoteUpIcon,
  Table01Icon,
  Link01Icon,
  Image01Icon,
  UndoIcon,
  RedoIcon,
  HighlighterIcon,
  ViewIcon,
  Download04Icon,
  Tick02Icon,
  Task01Icon,
  SparklesIcon
} from '@hugeicons/core-free-icons'
import type { CitationStyle, Paper, Reference } from '../types'
import { HIGHLIGHT_CATEGORIES } from '../types'
import { exportToPdf, exportToDocx } from '../lib/export'
import { inTextCitation } from '../lib/citations'
import { renderMarkdown } from '../lib/markdown'
import Icon from './Icon'
import ReferencesPanel from './ReferencesPanel'
import StructurePanel from './StructurePanel'

interface Props {
  paper: Paper
  citationStyle: CitationStyle
  onChange: (patch: Partial<Paper>) => void
  onBack: () => void
}

function TBtn({
  active,
  onClick,
  title,
  children
}: {
  active?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-sm transition ${
        active ? 'bg-accent text-bg' : 'text-mut hover:bg-panel2 hover:text-txt'
      }`}
    >
      {children}
    </button>
  )
}

function readingTime(paper: Paper): string {
  const text =
    paper.mode === 'source'
      ? paper.sourceText || ''
      : new DOMParser().parseFromString(paper.content || '', 'text/html').body.textContent || ''
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

export default function EditorView({ paper, citationStyle, onChange, onBack }: Props): JSX.Element {
  const [showRefs, setShowRefs] = useState(true)
  const [showStructure, setShowStructure] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [preview, setPreview] = useState(true)
  const [linkDialog, setLinkDialog] = useState<null | 'link' | 'image'>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight.configure({ multicolor: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Placeholder.configure({ placeholder: 'Start writing your paper…' }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell
    ],
    content: paper.content,
    onUpdate: ({ editor }) => onChange({ content: editor.getHTML() })
  })

  const insertCitation = (ref: Reference): void => {
    const index = paper.references.findIndex((r) => r.id === ref.id)
    const marker = inTextCitation(ref, citationStyle, index < 0 ? 0 : index)
    if (paper.mode === 'rich' && editor) editor.chain().focus().insertContent(` ${marker} `).run()
    else onChange({ sourceText: (paper.sourceText || '') + ` ${marker} ` })
  }

  const doExport = async (kind: 'pdf' | 'docx'): Promise<void> => {
    try {
      setExporting(true)
      if (kind === 'pdf') await exportToPdf(paper, citationStyle)
      else await exportToDocx(paper, citationStyle)
    } catch (err) {
      alert('Export failed: ' + (err as Error).message)
    } finally {
      setExporting(false)
    }
  }

  const togglePublish = (): void => {
    if (paper.status === 'published') onChange({ status: 'draft' })
    else onChange({ status: 'published', publishedAt: Date.now() })
  }

  const updated = new Date(paper.updatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const published = paper.status === 'published'

  return (
    <div className="flex h-full flex-col">
      {/* Action bar */}
      <div className="flex items-center gap-2 border-b border-line px-5 py-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-mut transition hover:text-txt"
        >
          <Icon icon={ArrowLeft01Icon} size={16} /> Library
        </button>
        <span
          className={`flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-medium ${
            published ? 'bg-accent text-bg' : 'text-mut'
          }`}
        >
          <Icon icon={published ? Tick02Icon : Task01Icon} size={13} />
          {published ? 'Published' : 'Draft'}
        </span>

        <div className="ml-auto flex items-center gap-2">
          {paper.mode === 'rich' && (
            <button
              onClick={() => setShowStructure((s) => !s)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition ${
                showStructure
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-line text-mut hover:text-txt'
              }`}
              title="Reverse-outline your draft"
            >
              <Icon icon={SparklesIcon} size={15} /> Structure
            </button>
          )}
          <button
            onClick={() => setShowRefs((s) => !s)}
            className="rounded-lg border border-line px-3 py-1.5 text-sm text-mut transition hover:text-txt"
          >
            {showRefs ? 'Hide' : 'Show'} references
          </button>
          <button
            disabled={exporting}
            onClick={() => doExport('pdf')}
            className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2 disabled:opacity-50"
          >
            <Icon icon={Download04Icon} size={16} /> PDF
          </button>
          <button
            disabled={exporting}
            onClick={() => doExport('docx')}
            className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-txt transition hover:bg-panel2 disabled:opacity-50"
          >
            <Icon icon={Download04Icon} size={16} /> Word
          </button>
          <button
            onClick={togglePublish}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-sm font-semibold text-bg transition hover:opacity-90"
          >
            <Icon icon={published ? Task01Icon : Tick02Icon} size={16} />
            {published ? 'Save as draft' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-5 py-1.5">
        <div className="flex rounded-lg border border-line p-0.5 text-xs">
          <button
            onClick={() => onChange({ mode: 'rich' })}
            className={`rounded-md px-3 py-1 transition ${
              paper.mode === 'rich' ? 'bg-accent text-bg' : 'text-mut'
            }`}
          >
            Rich text
          </button>
          <button
            onClick={() => onChange({ mode: 'source' })}
            className={`rounded-md px-3 py-1 transition ${
              paper.mode === 'source' ? 'bg-accent text-bg' : 'text-mut'
            }`}
          >
            Markdown / LaTeX
          </button>
        </div>

        {paper.mode === 'source' && (
          <button
            onClick={() => setPreview((p) => !p)}
            className={`ml-2 flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs transition ${
              preview ? 'bg-panel2 text-txt' : 'text-mut'
            }`}
          >
            <Icon icon={ViewIcon} size={14} /> Preview
          </button>
        )}

        {paper.mode === 'rich' && editor && (
          <>
            <span className="mx-1.5 h-5 w-px bg-line" />
            <TBtn title="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
              <span className="font-display font-bold">H1</span>
            </TBtn>
            <TBtn title="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              <span className="font-display font-bold">H2</span>
            </TBtn>
            <TBtn title="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
              <span className="font-display font-bold">H3</span>
            </TBtn>
            <span className="mx-1.5 h-5 w-px bg-line" />
            <TBtn title="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
              <Icon icon={TextBoldIcon} size={16} />
            </TBtn>
            <TBtn title="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
              <Icon icon={TextItalicIcon} size={16} />
            </TBtn>
            <TBtn title="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
              <Icon icon={TextUnderlineIcon} size={16} />
            </TBtn>
            <TBtn title="Inline code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}>
              <Icon icon={SourceCodeIcon} size={16} />
            </TBtn>
            <span className="mx-1.5 h-5 w-px bg-line" />
            <TBtn title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
              <Icon icon={LeftToRightListBulletIcon} size={16} />
            </TBtn>
            <TBtn title="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
              <Icon icon={LeftToRightListNumberIcon} size={16} />
            </TBtn>
            <TBtn title="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
              <Icon icon={QuoteUpIcon} size={16} />
            </TBtn>
            <span className="mx-1.5 h-5 w-px bg-line" />
            <TBtn title="Insert link" onClick={() => setLinkDialog('link')}>
              <Icon icon={Link01Icon} size={16} />
            </TBtn>
            <TBtn title="Insert image" onClick={() => setLinkDialog('image')}>
              <Icon icon={Image01Icon} size={16} />
            </TBtn>
            <TBtn title="Insert table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
              <Icon icon={Table01Icon} size={16} />
            </TBtn>
            <span className="mx-1.5 h-5 w-px bg-line" />
            {/* highlight categories */}
            {HIGHLIGHT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                title={`Highlight: ${c.label}`}
                onClick={() => editor.chain().focus().toggleHighlight({ color: c.color }).run()}
                className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-panel2"
              >
                <span className="h-4 w-4 rounded-sm border border-line" style={{ background: c.color }} />
              </button>
            ))}
            <TBtn title="Remove highlight" onClick={() => editor.chain().focus().unsetHighlight().run()}>
              <Icon icon={HighlighterIcon} size={16} />
            </TBtn>
            <span className="mx-1.5 h-5 w-px bg-line" />
            <TBtn title="Undo" onClick={() => editor.chain().focus().undo().run()}>
              <Icon icon={UndoIcon} size={16} />
            </TBtn>
            <TBtn title="Redo" onClick={() => editor.chain().focus().redo().run()}>
              <Icon icon={RedoIcon} size={16} />
            </TBtn>
          </>
        )}
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        <div className="flex-1 overflow-y-auto">
          {paper.mode === 'source' && preview ? (
            <div className="grid h-full grid-cols-2 divide-x divide-line">
              <textarea
                value={paper.sourceText || ''}
                onChange={(e) => onChange({ sourceText: e.target.value })}
                placeholder={'# Heading\n\nWrite Markdown or LaTeX…\n\n$$E = mc^2$$'}
                className="h-full w-full resize-none border-none bg-transparent p-8 font-mono text-sm leading-relaxed text-txt outline-none"
                spellCheck={false}
              />
              <div className="overflow-y-auto p-8">
                <div className="paper-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(paper.sourceText || '') }} />
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-read px-6 py-12">
              <button onClick={onBack} className="mb-8 flex items-center gap-1.5 text-sm text-mut transition hover:text-txt">
                <Icon icon={ArrowLeft01Icon} size={16} /> Home
              </button>
              <input
                value={paper.title}
                onChange={(e) => onChange({ title: e.target.value })}
                placeholder="Paper title"
                className="w-full border-none bg-transparent font-display text-4xl font-bold leading-tight text-txt outline-none placeholder:text-faint"
              />
              <div className="mb-8 mt-3 flex items-center gap-3 text-sm text-faint">
                <span>{readingTime(paper)}</span>
                <span className="rounded-md bg-panel2 px-2 py-0.5 text-mut">Last updated: {updated}</span>
              </div>
              {paper.mode === 'rich' ? (
                <EditorContent editor={editor} className="paper-prose" />
              ) : (
                <textarea
                  value={paper.sourceText || ''}
                  onChange={(e) => onChange({ sourceText: e.target.value })}
                  placeholder={'# Heading\n\nWrite Markdown or LaTeX…\n\n$$E = mc^2$$'}
                  className="min-h-[55vh] w-full resize-none border-none bg-transparent font-mono text-sm leading-relaxed text-txt outline-none"
                  spellCheck={false}
                />
              )}
            </div>
          )}
        </div>

        {showRefs && (
          <ReferencesPanel
            references={paper.references}
            citationStyle={citationStyle}
            onChange={(references) => onChange({ references })}
            onInsert={insertCitation}
          />
        )}

        {showStructure && paper.mode === 'rich' && (
          <StructurePanel editor={editor} title={paper.title} onClose={() => setShowStructure(false)} />
        )}
      </div>

      {linkDialog && editor && (
        <LinkImageDialog
          kind={linkDialog}
          onClose={() => setLinkDialog(null)}
          onSubmit={(url, text) => {
            if (linkDialog === 'image') {
              editor.chain().focus().setImage({ src: url, alt: text || undefined }).run()
            } else if (editor.state.selection.empty && text) {
              editor.chain().focus().insertContent(`<a href="${url}">${text}</a>`).run()
            } else {
              editor.chain().focus().setLink({ href: url }).run()
            }
            setLinkDialog(null)
          }}
        />
      )}
    </div>
  )
}

function LinkImageDialog({
  kind,
  onClose,
  onSubmit
}: {
  kind: 'link' | 'image'
  onClose: () => void
  onSubmit: (url: string, text: string) => void
}): JSX.Element {
  const [url, setUrl] = useState('https://')
  const [text, setText] = useState('')
  const isImage = kind === 'image'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl border border-line bg-panel p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-3 font-display text-lg font-semibold text-txt">
          {isImage ? 'Insert image link' : 'Insert link'}
        </h3>
        <label className="mb-3 block">
          <span className="mb-1 block text-xs font-medium text-mut">{isImage ? 'Image URL' : 'Web link URL'}</span>
          <input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={isImage ? 'https://example.com/figure.png' : 'https://example.com'}
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-txt/40"
          />
        </label>
        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-medium text-mut">
            {isImage ? 'Caption / alt text (optional)' : 'Display text (optional)'}
          </span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-txt/40"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-mut hover:text-txt">
            Cancel
          </button>
          <button
            onClick={() => url && url !== 'https://' && onSubmit(url, text)}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:opacity-90"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  )
}

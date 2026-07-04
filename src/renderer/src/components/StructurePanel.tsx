import { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Cancel01Icon,
  SparklesIcon,
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  ArrowRight01Icon,
  ArrowReloadHorizontalIcon
} from '@hugeicons/core-free-icons'
import {
  analyzeStructure,
  extractBlocks,
  StructureError,
  NOT_CONFIGURED,
  type Analysis,
  type Block,
  type NoteType,
  type Role
} from '../lib/structure'
import Icon from './Icon'

interface Props {
  editor: Editor | null
  title: string
  onClose: () => void
}

const ROLE_STYLE: Record<Role, string> = {
  hook: 'bg-purple-500/15 text-purple-300',
  background: 'bg-slate-500/15 text-slate-300',
  thesis: 'bg-accent/20 text-accent',
  claim: 'bg-blue-500/15 text-blue-300',
  evidence: 'bg-emerald-500/15 text-emerald-300',
  analysis: 'bg-teal-500/15 text-teal-300',
  counterpoint: 'bg-amber-500/15 text-amber-300',
  transition: 'bg-zinc-500/15 text-zinc-300',
  conclusion: 'bg-indigo-500/15 text-indigo-300',
  other: 'bg-zinc-500/15 text-zinc-400'
}

const NOTE_STYLE: Record<NoteType, { label: string; dot: string }> = {
  gap: { label: 'Gap', dot: 'bg-red-400' },
  order: { label: 'Order', dot: 'bg-blue-400' },
  mismatch: { label: 'Mismatch', dot: 'bg-amber-400' },
  flow: { label: 'Flow', dot: 'bg-purple-400' },
  strength: { label: 'Strength', dot: 'bg-emerald-400' }
}

export default function StructurePanel({ editor, title, onClose }: Props): JSX.Element {
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [blocks, setBlocks] = useState<Block[]>([])
  const [error, setError] = useState<string | null>(null)
  const [notConfigured, setNotConfigured] = useState(false)

  const run = async (): Promise<void> => {
    if (!editor) return
    setError(null)
    setNotConfigured(false)
    const snapshot = extractBlocks(editor)
    if (snapshot.length === 0) {
      setError('Write a little first, then check the structure.')
      return
    }
    setBlocks(snapshot)
    setLoading(true)
    try {
      const result = await analyzeStructure(title, snapshot)
      setAnalysis(result)
    } catch (e) {
      if (e instanceof StructureError && e.message === NOT_CONFIGURED) setNotConfigured(true)
      else setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const scrollTo = (blockIndex: number): void => {
    if (blockIndex < 0 || !editor) return
    const b = blocks.find((x) => x.index === blockIndex)
    if (!b) return
    editor.chain().focus().setTextSelection(b.pos).scrollIntoView().run()
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-txt">
            <Icon icon={SparklesIcon} size={15} /> Structure mirror
          </h3>
          <p className="text-[11px] text-faint">The shape of what you&apos;ve written</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1.5 text-faint transition hover:bg-panel2 hover:text-txt"
          title="Close"
        >
          <Icon icon={Cancel01Icon} size={16} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {notConfigured ? (
          <div className="rounded-lg border border-line bg-bg p-4 text-sm text-mut">
            <p className="font-medium text-txt">Connect a project first</p>
            <p className="mt-1.5 text-[13px] leading-relaxed">
              The structure mirror runs on your Supabase backend. Add your Supabase URL and key in{' '}
              <span className="text-txt">Settings → Cloud sync</span>, then deploy the
              <code className="mx-1 rounded bg-panel2 px-1 py-0.5 text-[11px]">analyze-structure</code>
              function (see SETUP.md).
            </p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-2 rounded-lg border border-line bg-bg p-3 text-[13px] text-mut">
            <Icon icon={AlertCircleIcon} size={16} className="mt-0.5 shrink-0 text-amber-400" />
            <span>{error}</span>
          </div>
        ) : !analysis ? (
          <div className="mt-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-panel2">
              <Icon icon={SparklesIcon} size={22} className="text-accent" />
            </div>
            <p className="mt-3 text-sm font-medium text-txt">Mirror your structure</p>
            <p className="mx-auto mt-1.5 max-w-[16rem] text-[13px] leading-relaxed text-mut">
              Get a reverse outline of your draft — what each part is doing, your thesis, and where
              the argument could sit better. It doesn&apos;t rewrite your words.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Thesis */}
            <section>
              <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-faint">
                Thesis
              </h4>
              {analysis.thesisFound ? (
                <p className="rounded-lg border border-line bg-bg p-3 text-[13px] leading-relaxed text-txt">
                  {analysis.thesis}
                </p>
              ) : (
                <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-[13px] leading-relaxed text-mut">
                  <Icon icon={AlertCircleIcon} size={15} className="mt-0.5 shrink-0 text-amber-400" />
                  No clear thesis yet — try stating your main argument in one sentence.
                </p>
              )}
            </section>

            {/* Reverse outline */}
            {analysis.outline.length > 0 && (
              <section>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Reverse outline
                </h4>
                <ul className="space-y-1">
                  {analysis.outline.map((item) => (
                    <li key={item.index}>
                      <button
                        onClick={() => scrollTo(item.index)}
                        className="group flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition hover:bg-panel2"
                      >
                        <span
                          className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${ROLE_STYLE[item.role] || ROLE_STYLE.other}`}
                        >
                          {item.role}
                        </span>
                        <span className="min-w-0 text-[13px] leading-snug text-mut group-hover:text-txt">
                          {item.oneLine}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Notes */}
            {analysis.notes.length > 0 && (
              <section>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  What to look at
                </h4>
                <ul className="space-y-2">
                  {analysis.notes.map((note, i) => {
                    const style = NOTE_STYLE[note.type] || NOTE_STYLE.gap
                    const clickable = note.blockIndex >= 0
                    return (
                      <li key={i}>
                        <button
                          onClick={() => scrollTo(note.blockIndex)}
                          disabled={!clickable}
                          className={`flex w-full items-start gap-2.5 rounded-lg border border-line bg-bg p-3 text-left ${
                            clickable ? 'transition hover:border-txt/30' : 'cursor-default'
                          }`}
                        >
                          <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                          <span className="min-w-0">
                            <span className="mb-0.5 flex items-center gap-1.5">
                              <span className="text-[11px] font-semibold text-txt">{style.label}</span>
                              {clickable && (
                                <Icon icon={ArrowRight01Icon} size={12} className="text-faint" />
                              )}
                            </span>
                            <span className="block text-[13px] leading-relaxed text-mut">
                              {note.message}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {analysis.notes.length === 0 && (
              <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-[13px] text-mut">
                <Icon icon={CheckmarkCircle02Icon} size={15} className="text-emerald-400" />
                No structural issues stood out — nicely shaped.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Analyze button */}
      <div className="border-t border-line p-3">
        <button
          onClick={run}
          disabled={loading || !editor}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Icon icon={ArrowReloadHorizontalIcon} size={16} className="animate-spin" />
              Reading your draft…
            </>
          ) : (
            <>
              <Icon icon={SparklesIcon} size={16} />
              {analysis ? 'Analyze again' : 'Analyze structure'}
            </>
          )}
        </button>
      </div>
    </aside>
  )
}

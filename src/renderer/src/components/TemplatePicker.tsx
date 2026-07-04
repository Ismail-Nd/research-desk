import { ESSAY_TEMPLATES, type EssayTemplate } from '../lib/templates'
import Icon from './Icon'

interface Props {
  open: boolean
  onClose: () => void
  onSelect: (template: EssayTemplate) => void
}

export default function TemplatePicker({ open, onClose, onSelect }: Props): JSX.Element | null {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-line bg-panel p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl font-semibold text-txt">Start a new document</h3>
        <p className="mt-1 text-sm text-mut">
          Pick a structure to write into — or start from a blank page.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ESSAY_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className="card-hover group flex items-start gap-3 rounded-xl border border-line bg-bg p-4 text-left transition hover:border-txt/30"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-panel2 text-mut transition group-hover:text-accent">
                <Icon icon={t.icon} size={18} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-semibold text-txt">{t.name}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-mut">
                  {t.description}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-mut hover:text-txt">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

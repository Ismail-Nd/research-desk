import { useState } from 'react'
import type { AppSettings, CitationStyle } from '../types'

interface Props {
  settings: AppSettings
  onSave: (s: AppSettings) => void
}

const styles: CitationStyle[] = ['APA', 'MLA', 'IEEE']

export default function SettingsView({ settings, onSave }: Props): JSX.Element {
  const [form, setForm] = useState<AppSettings>(settings)
  const [saved, setSaved] = useState(false)

  const update = (patch: Partial<AppSettings>): void => {
    setForm((f) => ({ ...f, ...patch }))
    setSaved(false)
  }

  const save = (): void => {
    onSave(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-read px-8 py-12">
        <p className="text-sm text-faint">Preferences</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-txt">Settings</h1>

        <div className="mt-8 space-y-5">
          {/* Citation style */}
          <section className="rounded-xl border border-line bg-panel p-6">
            <h2 className="text-sm font-semibold text-txt">Citation style</h2>
            <p className="mb-3 text-xs text-mut">Used for in-text citations and the bibliography.</p>
            <div className="flex gap-2">
              {styles.map((s) => (
                <button
                  key={s}
                  onClick={() => update({ citationStyle: s })}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                    form.citationStyle === s
                      ? 'border-accent/60 bg-accent/10 text-accent'
                      : 'border-line text-mut hover:text-txt'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </section>

          {/* Profile */}
          <section className="rounded-xl border border-line bg-panel p-6">
            <h2 className="text-sm font-semibold text-txt">Your researcher profile</h2>
            <p className="mb-3 text-xs text-mut">Shown on papers you publish to the cloud.</p>
            <label className="mb-3 block">
              <span className="mb-1 block text-xs font-medium text-mut">Display name</span>
              <input
                value={form.displayName || ''}
                onChange={(e) => update({ displayName: e.target.value })}
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-accent/60"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-mut">Affiliation</span>
              <input
                value={form.affiliation || ''}
                onChange={(e) => update({ affiliation: e.target.value })}
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-accent/60"
              />
            </label>
          </section>

          {/* Cloud */}
          <section className="rounded-xl border border-line bg-panel p-6">
            <h2 className="text-sm font-semibold text-txt">Cloud sync (optional)</h2>
            <p className="mb-3 text-xs text-mut">
              Connect a free Supabase project to enable the shared paper library with real views and
              followers. Leave blank to keep using the built-in sample data. See SETUP.md for the
              step-by-step guide.
            </p>
            <label className="mb-3 block">
              <span className="mb-1 block text-xs font-medium text-mut">Supabase URL</span>
              <input
                value={form.supabaseUrl || ''}
                onChange={(e) => update({ supabaseUrl: e.target.value })}
                placeholder="https://xxxx.supabase.co"
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-accent/60"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-mut">Supabase anon key</span>
              <input
                value={form.supabaseAnonKey || ''}
                onChange={(e) => update({ supabaseAnonKey: e.target.value })}
                placeholder="eyJ..."
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-txt outline-none focus:border-accent/60"
              />
            </label>
          </section>

          <div className="flex items-center gap-3 pb-8">
            <button
              onClick={save}
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:opacity-90"
            >
              Save settings
            </button>
            {saved && <span className="text-sm text-mut">Saved ✓</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

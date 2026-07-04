import { useEffect, useState, useCallback } from 'react'
import type {
  AppSettings,
  AuthUser,
  DiscoverPaper,
  Paper,
  Researcher,
  StoredReading,
  Theme
} from './types'
import { initSupabase } from './lib/supabase'
import { restoreSession, signOut as doSignOut } from './lib/auth'
import TopBar, { type View } from './components/TopBar'
import CommandPalette, { type Command } from './components/CommandPalette'
import AuthScreen from './components/AuthScreen'
import LibraryView from './components/LibraryView'
import EditorView from './components/EditorView'
import DiscoverView from './components/DiscoverView'
import PaperReader from './components/PaperReader'
import HighlightsView from './components/HighlightsView'
import SettingsView from './components/SettingsView'
import TemplatePicker from './components/TemplatePicker'
import { getTemplate, type EssayTemplate } from './lib/templates'

function newPaper(template?: EssayTemplate): Paper {
  const now = Date.now()
  const t = template ?? getTemplate('blank')
  return {
    id: crypto.randomUUID(),
    title: t.title,
    content: t.content,
    sourceText: '',
    mode: 'rich',
    references: [],
    status: 'draft',
    createdAt: now,
    updatedAt: now
  }
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme)
}

export default function App(): JSX.Element {
  const [view, setView] = useState<View>('library')
  const [papers, setPapers] = useState<Paper[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [settings, setSettings] = useState<AppSettings>({ citationStyle: 'APA', theme: 'dark' })
  const [loaded, setLoaded] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // Discover reading
  const [reading, setReading] = useState<{ paper: DiscoverPaper; researcher?: Researcher } | null>(null)
  const [highlights, setHighlights] = useState<Record<string, StoredReading>>({})

  const theme: Theme = settings.theme || 'dark'

  useEffect(() => {
    ;(async () => {
      const [loadedPapers, loadedSettings, loadedHl] = await Promise.all([
        window.api.papers.load() as Promise<Paper[]>,
        window.api.settings.load() as Promise<AppSettings>,
        window.api.highlights.load() as Promise<Record<string, StoredReading>>
      ])
      // migrate any older papers missing a status
      const migrated = (Array.isArray(loadedPapers) ? loadedPapers : []).map((p) => ({
        status: 'draft' as const,
        ...p
      }))
      setPapers(migrated)
      setHighlights(loadedHl || {})
      const s: AppSettings = { citationStyle: 'APA', theme: 'dark', ...loadedSettings }
      setSettings(s)
      applyTheme(s.theme || 'dark')
      initSupabase(s)
      setLoaded(true)
      const restored = await restoreSession()
      setUser(restored)
      setAuthChecked(true)
    })()
  }, [])

  useEffect(() => {
    if (!loaded) return
    const t = setTimeout(() => window.api.papers.save(papers), 400)
    return () => clearTimeout(t)
  }, [papers, loaded])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activePaper = papers.find((p) => p.id === activeId) || null

  const updatePaper = useCallback((id: string, patch: Partial<Paper>) => {
    setPapers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)))
  }, [])

  const createPaper = useCallback((template?: EssayTemplate) => {
    const p = newPaper(template)
    setPapers((prev) => [p, ...prev])
    setActiveId(p.id)
    setView('editor')
    setPickerOpen(false)
  }, [])

  const openPicker = useCallback(() => setPickerOpen(true), [])

  const openPaper = useCallback((id: string) => {
    setActiveId(id)
    setView('editor')
  }, [])

  const deletePaper = useCallback(
    (id: string) => {
      setPapers((prev) => prev.filter((p) => p.id !== id))
      if (activeId === id) {
        setActiveId(null)
        setView('library')
      }
    },
    [activeId]
  )

  const saveSettings = useCallback((s: AppSettings) => {
    setSettings(s)
    window.api.settings.save(s)
    applyTheme(s.theme || 'dark')
    initSupabase(s)
  }, [])

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next: AppSettings = { ...prev, theme: (prev.theme || 'dark') === 'dark' ? 'light' : 'dark' }
      window.api.settings.save(next)
      applyTheme(next.theme || 'dark')
      return next
    })
  }, [])

  const saveHighlight = useCallback((paper: DiscoverPaper, html: string) => {
    setHighlights((prev) => {
      const next: Record<string, StoredReading> = {
        ...prev,
        [paper.id]: { html, paper, updatedAt: Date.now() }
      }
      window.api.highlights.save(next)
      return next
    })
  }, [])

  const citeInto = useCallback(
    (ref: Paper['references'][number]) => {
      let target = activePaper
      if (!target) {
        target = newPaper()
        const created = target
        setPapers((prev) => [created, ...prev])
        setActiveId(created.id)
      }
      updatePaper(target.id, { references: [...target.references, ref] })
      setView('editor')
    },
    [activePaper, updatePaper]
  )

  const signOut = useCallback(async () => {
    await doSignOut()
    setUser(null)
    setView('library')
  }, [])

  const commands: Command[] = [
    { id: 'new', label: 'New paper', hint: '+', run: openPicker },
    { id: 'library', label: 'Go to My Papers', run: () => setView('library') },
    { id: 'discover', label: 'Go to Discover', run: () => setView('discover') },
    { id: 'highlights', label: 'Go to Highlights', run: () => setView('highlights') },
    { id: 'settings', label: 'Go to Settings', run: () => setView('settings') },
    { id: 'theme', label: 'Toggle dark / light theme', run: toggleTheme }
  ]

  if (!authChecked) {
    return <div className="flex h-full items-center justify-center bg-bg text-mut">Loading…</div>
  }

  if (!user) {
    return (
      <div className="h-full bg-bg text-txt">
        <AuthScreen onSignedIn={setUser} onOpenSettings={() => undefined} />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-bg text-txt">
      <TopBar
        view={view}
        setView={setView}
        onNew={openPicker}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
        user={user}
        onSignOut={signOut}
      />

      <main className="min-h-0 flex-1 overflow-hidden">
        {view === 'library' && (
          <LibraryView papers={papers} onOpen={openPaper} onNew={openPicker} onDelete={deletePaper} />
        )}
        {view === 'editor' && activePaper && (
          <EditorView
            key={activePaper.id}
            paper={activePaper}
            citationStyle={settings.citationStyle || 'APA'}
            onChange={(patch) => updatePaper(activePaper.id, patch)}
            onBack={() => setView('library')}
          />
        )}
        {view === 'editor' && !activePaper && (
          <div className="flex h-full items-center justify-center">
            <button onClick={openPicker} className="rounded-lg bg-accent px-5 py-2.5 font-medium text-bg hover:opacity-90">
              Create a new paper
            </button>
          </div>
        )}
        {view === 'discover' && (
          <DiscoverView
            onCite={citeInto}
            onOpen={(paper, researcher) => {
              setReading({ paper, researcher })
              setView('reader')
            }}
          />
        )}
        {view === 'reader' && reading && (
          <PaperReader
            key={reading.paper.id}
            paper={reading.paper}
            researcher={reading.researcher}
            savedHtml={highlights[reading.paper.id]?.html}
            onBack={() => setView('discover')}
            onCite={citeInto}
            onSaveHtml={(html) => saveHighlight(reading.paper, html)}
          />
        )}
        {view === 'highlights' && (
          <HighlightsView
            highlights={highlights}
            onCite={citeInto}
            onOpen={(paper) => {
              setReading({ paper })
              setView('reader')
            }}
          />
        )}
        {view === 'settings' && <SettingsView settings={settings} onSave={saveSettings} />}
      </main>

      <CommandPalette open={paletteOpen} commands={commands} onClose={() => setPaletteOpen(false)} />
      <TemplatePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={createPaper} />
    </div>
  )
}

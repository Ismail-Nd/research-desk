export interface Reference {
  id: string
  authors: string[] // ["Smith, J.", "Doe, A."]
  year: string
  title: string
  source: string // journal / conference / publisher
  url?: string
  doi?: string
}

export type PaperStatus = 'draft' | 'published'

export interface Paper {
  id: string
  title: string
  /** HTML content from the editor */
  content: string
  /** Raw markdown/LaTeX content when in source mode */
  sourceText?: string
  mode: 'rich' | 'source'
  references: Reference[]
  status: PaperStatus
  publishedAt?: number
  createdAt: number
  updatedAt: number
}

/** Highlight categories — the colour of a highlight encodes its category. */
export type HighlightCategory = 'key' | 'evidence' | 'definition' | 'critique' | 'method'

export interface HighlightDef {
  id: HighlightCategory
  label: string
  className: string
  /** rgba used by the TipTap Highlight mark; mirrors the .hl-* classes in CSS. */
  color: string
}

export const HIGHLIGHT_CATEGORIES: HighlightDef[] = [
  { id: 'key', label: 'Key point', className: 'hl-key', color: 'rgba(214,158,46,0.4)' },
  { id: 'evidence', label: 'Evidence', className: 'hl-evidence', color: 'rgba(56,161,105,0.38)' },
  { id: 'definition', label: 'Definition', className: 'hl-definition', color: 'rgba(49,130,206,0.38)' },
  { id: 'critique', label: 'Critique / question', className: 'hl-critique', color: 'rgba(229,62,62,0.36)' },
  { id: 'method', label: 'Method', className: 'hl-method', color: 'rgba(128,90,213,0.4)' }
]

/** User's saved reading + highlights for a Discover paper (stored locally),
    keyed by paper id in highlights.json. Keeps the source paper so each
    highlight can be cited or reopened later. */
export interface StoredReading {
  html: string
  paper: DiscoverPaper
  updatedAt: number
}

export interface AuthUser {
  id: string
  name: string
  email?: string
  provider: 'google' | 'local'
  avatarUrl?: string
}

export interface Researcher {
  id: string
  name: string
  affiliation: string
  followers: number
  papers: number
}

export interface DiscoverPaper {
  id: string
  title: string
  abstract: string
  authors: string[]
  researcherId: string
  year: number
  venue: string
  views: number
  citations: number
  url?: string
  tags: string[]
}

export type CitationStyle = 'APA' | 'MLA' | 'IEEE'

export type Theme = 'dark' | 'light'

export interface AppSettings {
  supabaseUrl?: string
  supabaseAnonKey?: string
  citationStyle?: CitationStyle
  displayName?: string
  affiliation?: string
  theme?: Theme
}

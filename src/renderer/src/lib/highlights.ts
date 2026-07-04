import { HIGHLIGHT_CATEGORIES, type HighlightCategory } from '../types'

const norm = (s: string): string => s.replace(/\s+/g, '').toLowerCase()

const colorToCategory = new Map<string, HighlightCategory>(
  HIGHLIGHT_CATEGORIES.map((c) => [norm(c.color), c.id])
)

export interface ExtractedHighlight {
  key: string
  text: string
  category: HighlightCategory | null
}

/** Pull the highlighted passages out of saved reading HTML. */
export function extractHighlights(html: string): ExtractedHighlight[] {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  return Array.from(doc.querySelectorAll('mark'))
    .map((m, i) => {
      const color = m.getAttribute('data-color') || (m as HTMLElement).style.backgroundColor || ''
      return {
        key: String(i),
        text: (m.textContent || '').replace(/\s+/g, ' ').trim(),
        category: colorToCategory.get(norm(color)) ?? null
      }
    })
    .filter((h) => h.text.length > 0)
}

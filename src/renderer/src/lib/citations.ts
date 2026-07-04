import type { CitationStyle, Reference } from '../types'

function authorsApa(authors: string[]): string {
  if (authors.length === 0) return ''
  if (authors.length === 1) return authors[0]
  if (authors.length <= 20) {
    return authors.slice(0, -1).join(', ') + ', & ' + authors[authors.length - 1]
  }
  return authors.slice(0, 19).join(', ') + ', ... ' + authors[authors.length - 1]
}

function authorsMla(authors: string[]): string {
  if (authors.length === 0) return ''
  if (authors.length === 1) return authors[0]
  if (authors.length === 2) return authors[0] + ', and ' + authors[1]
  return authors[0] + ', et al'
}

function authorsIeee(authors: string[]): string {
  return authors.join(', ')
}

/** Format a single reference into a bibliography entry string. */
export function formatReference(ref: Reference, style: CitationStyle): string {
  const link = ref.doi ? `https://doi.org/${ref.doi}` : ref.url || ''
  switch (style) {
    case 'APA':
      return `${authorsApa(ref.authors)} (${ref.year}). ${ref.title}. ${ref.source}.${
        link ? ` ${link}` : ''
      }`.trim()
    case 'MLA':
      return `${authorsMla(ref.authors)}. "${ref.title}." ${ref.source}, ${ref.year}.${
        link ? ` ${link}.` : ''
      }`.trim()
    case 'IEEE':
      return `${authorsIeee(ref.authors)}, "${ref.title}," ${ref.source}, ${ref.year}.${
        link ? ` [Online]. Available: ${link}` : ''
      }`.trim()
  }
}

/** In-text citation marker, e.g. (Smith, 2020) or [1]. */
export function inTextCitation(
  ref: Reference,
  style: CitationStyle,
  index: number
): string {
  if (style === 'IEEE') return `[${index + 1}]`
  const first = ref.authors[0] || 'Anonymous'
  const surname = first.split(',')[0].trim()
  if (style === 'MLA') return `(${surname})`
  return `(${surname}, ${ref.year})`
}

export function buildBibliography(refs: Reference[], style: CitationStyle): string[] {
  const sorted = [...refs]
  if (style !== 'IEEE') {
    sorted.sort((a, b) => (a.authors[0] || '').localeCompare(b.authors[0] || ''))
  }
  return sorted.map((r) => formatReference(r, style))
}

import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
  AlignmentType
} from 'docx'
import type { CitationStyle, Paper } from '../types'
import { buildBibliography } from './citations'

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** Build a clean, standalone HTML document for PDF rendering. */
export function buildPrintHtml(paper: Paper, style: CitationStyle): string {
  const bib = buildBibliography(paper.references, style)
  const body =
    paper.mode === 'source'
      ? `<pre class="source">${escapeHtml(paper.sourceText || '')}</pre>`
      : paper.content || '<p></p>'

  const bibHtml = bib.length
    ? `<h2 class="refs-title">References</h2><div class="refs">${bib
        .map((b) => `<p class="ref">${escapeHtml(b)}</p>`)
        .join('')}</div>`
    : ''

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { margin: 2.2cm; }
    body { font-family: Georgia, 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; color: #111; }
    h1 { font-size: 20pt; text-align: center; margin-bottom: 4pt; }
    h2 { font-size: 15pt; margin-top: 16pt; }
    h3 { font-size: 13pt; }
    p { margin: 6pt 0; text-align: justify; }
    blockquote { border-left: 3px solid #999; margin: 8pt 0; padding-left: 12pt; color: #444; font-style: italic; }
    code { font-family: Consolas, monospace; background: #f0f0f0; padding: 1px 4px; }
    pre.source { white-space: pre-wrap; font-family: Consolas, monospace; font-size: 10.5pt; background: #f6f6f6; padding: 10pt; border-radius: 6px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #aaa; padding: 4pt 8pt; }
    img { max-width: 100%; }
    .refs-title { border-bottom: 1px solid #ccc; padding-bottom: 4pt; }
    .ref { text-indent: -1.5em; padding-left: 1.5em; font-size: 11pt; }
  </style></head><body>
    <h1>${escapeHtml(paper.title || 'Untitled')}</h1>
    ${body}
    ${bibHtml}
  </body></html>`
}

export async function exportToPdf(paper: Paper, style: CitationStyle): Promise<void> {
  const html = buildPrintHtml(paper, style)
  const name = (paper.title || 'document').replace(/[^\w\- ]+/g, '').slice(0, 80)
  const res = await window.api.exportPdfHtml({ html, suggestedName: name })
  if (res && !res.ok && !res.canceled) {
    throw new Error(res.error || 'PDF export failed')
  }
}

// ---------------- DOCX ----------------
function htmlToDocxParagraphs(html: string): Paragraph[] {
  const doc = new DOMParser().parseFromString(html || '<p></p>', 'text/html')
  const out: Paragraph[] = []

  const inlineRuns = (el: Element | ChildNode): TextRun[] => {
    const runs: TextRun[] = []
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const t = node.textContent || ''
        if (t) runs.push(new TextRun(t))
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const e = node as Element
        const tag = e.tagName.toLowerCase()
        const text = e.textContent || ''
        if (!text) return
        if (tag === 'strong' || tag === 'b') runs.push(new TextRun({ text, bold: true }))
        else if (tag === 'em' || tag === 'i') runs.push(new TextRun({ text, italics: true }))
        else if (tag === 'code') runs.push(new TextRun({ text, font: 'Consolas' }))
        else if (tag === 'u') runs.push(new TextRun({ text, underline: {} }))
        else runs.push(...inlineRuns(e))
      }
    })
    return runs.length ? runs : [new TextRun('')]
  }

  doc.body.childNodes.forEach((node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const el = node as Element
    const tag = el.tagName.toLowerCase()
    switch (tag) {
      case 'h1':
        out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: inlineRuns(el) }))
        break
      case 'h2':
        out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: inlineRuns(el) }))
        break
      case 'h3':
        out.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: inlineRuns(el) }))
        break
      case 'blockquote':
        out.push(new Paragraph({ children: inlineRuns(el), indent: { left: 480 } }))
        break
      case 'ul':
      case 'ol':
        el.querySelectorAll('li').forEach((li) => {
          out.push(
            new Paragraph({
              children: inlineRuns(li),
              bullet: tag === 'ul' ? { level: 0 } : undefined,
              numbering: undefined
            })
          )
        })
        break
      case 'pre':
        out.push(
          new Paragraph({
            children: [new TextRun({ text: el.textContent || '', font: 'Consolas' })]
          })
        )
        break
      default:
        out.push(new Paragraph({ children: inlineRuns(el) }))
    }
  })
  return out.length ? out : [new Paragraph('')]
}

export async function exportToDocx(paper: Paper, style: CitationStyle): Promise<void> {
  const titlePara = new Paragraph({
    alignment: AlignmentType.CENTER,
    heading: HeadingLevel.TITLE,
    children: [new TextRun({ text: paper.title || 'Untitled', bold: true, size: 40 })]
  })

  const bodyParas =
    paper.mode === 'source'
      ? (paper.sourceText || '')
          .split('\n')
          .map((line) => new Paragraph({ children: [new TextRun(line)] }))
      : htmlToDocxParagraphs(paper.content)

  const bib = buildBibliography(paper.references, style)
  const refParas: Paragraph[] = []
  if (bib.length) {
    refParas.push(
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('References')] })
    )
    bib.forEach((b) => refParas.push(new Paragraph({ children: [new TextRun(b)] })))
  }

  const docx = new Document({
    sections: [{ children: [titlePara, ...bodyParas, ...refParas] }]
  })

  const blob = await Packer.toBlob(docx)
  const buffer = await blob.arrayBuffer()
  const name = (paper.title || 'document').replace(/[^\w\- ]+/g, '').slice(0, 80)
  const res = await window.api.saveBinary({ suggestedName: name, ext: 'docx', data: buffer })
  if (res && !res.ok && !res.canceled) {
    throw new Error(res.error || 'DOCX export failed')
  }
}

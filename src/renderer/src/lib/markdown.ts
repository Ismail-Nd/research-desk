import { marked } from 'marked'

marked.setOptions({ gfm: true, breaks: true })

/** Render Markdown source to HTML for the live preview pane. */
export function renderMarkdown(src: string): string {
  try {
    return marked.parse(src || '', { async: false }) as string
  } catch {
    return ''
  }
}

import type { Editor } from '@tiptap/react'
import { getClient } from './supabase'

/** Structural role a block can play — the shared vocabulary the templates use. */
export type Role =
  | 'hook'
  | 'background'
  | 'thesis'
  | 'claim'
  | 'evidence'
  | 'analysis'
  | 'counterpoint'
  | 'transition'
  | 'conclusion'
  | 'other'

export interface OutlineItem {
  index: number
  role: Role
  oneLine: string
}

export type NoteType = 'gap' | 'order' | 'mismatch' | 'flow' | 'strength'

export interface Note {
  type: NoteType
  message: string
  blockIndex: number
}

export interface Analysis {
  thesisFound: boolean
  thesis: string
  outline: OutlineItem[]
  notes: Note[]
}

/** A top-level block of the document, with the editor position needed to scroll to it. */
export interface Block {
  index: number
  type: string
  level?: number
  text: string
  placeholder: boolean
  pos: number
}

/**
 * Pull the meaningful top-level blocks out of the editor in document order.
 * Empty paragraphs are skipped. A block is marked `placeholder` when all of its
 * text is italic — i.e. it's still an unfilled template hint the writer hasn't
 * replaced yet.
 */
export function extractBlocks(editor: Editor): Block[] {
  const out: Block[] = []
  editor.state.doc.forEach((node, offset) => {
    const text = node.textContent.replace(/\s+/g, ' ').trim()
    if (!text) return

    let sawText = false
    let allItalic = true
    node.descendants((child) => {
      if (child.isText) {
        sawText = true
        if (!child.marks.some((m) => m.type.name === 'italic')) allItalic = false
      }
      return true
    })

    out.push({
      index: out.length,
      type: node.type.name,
      level: node.type.name === 'heading' ? (node.attrs.level as number) : undefined,
      text,
      placeholder: sawText && allItalic,
      pos: offset + 1
    })
  })
  return out
}

export class StructureError extends Error {}

/** Reasons analysis can't run that the UI wants to handle specifically. */
export const NOT_CONFIGURED = 'not-configured'

/**
 * Send the draft's blocks to the analyze-structure Edge Function and return the
 * parsed analysis. Throws StructureError(NOT_CONFIGURED) when no Supabase
 * project is connected.
 */
export async function analyzeStructure(title: string, blocks: Block[]): Promise<Analysis> {
  const client = getClient()
  if (!client) throw new StructureError(NOT_CONFIGURED)

  const payload = {
    title,
    blocks: blocks.map((b) => ({
      index: b.index,
      type: b.type,
      level: b.level,
      text: b.text.slice(0, 800),
      placeholder: b.placeholder
    }))
  }

  const { data, error } = await client.functions.invoke('analyze-structure', { body: payload })
  if (error) {
    // Supabase wraps non-2xx responses; try to surface the function's message.
    let msg = error.message || 'Analysis failed.'
    try {
      const ctx = (error as { context?: Response }).context
      if (ctx && typeof ctx.json === 'function') {
        const body = await ctx.json()
        if (body?.error) msg = body.error
      }
    } catch {
      /* keep the generic message */
    }
    throw new StructureError(msg)
  }
  if (data?.error) throw new StructureError(data.error)
  return data as Analysis
}

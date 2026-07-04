// Supabase Edge Function: analyze-structure
//
// Reads a draft (already split into blocks by the desktop app), asks Claude to
// produce a "reverse outline" — the structure the writer actually wrote — plus
// a short list of structural notes. The Anthropic API key never leaves the
// server; the desktop app only ever sees the resulting JSON.
//
// Deploy:  supabase functions deploy analyze-structure
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
//          (optional) supabase secrets set STRUCTURE_MODEL=claude-sonnet-5

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = Deno.env.get('STRUCTURE_MODEL') || 'claude-sonnet-5'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

const ROLES = [
  'hook',
  'background',
  'thesis',
  'claim',
  'evidence',
  'analysis',
  'counterpoint',
  'transition',
  'conclusion',
  'other'
]

interface InBlock {
  index: number
  type: string
  level?: number
  text: string
  placeholder?: boolean
}

// The tool schema doubles as the exact output contract we hand back to the app.
const OUTPUT_TOOL = {
  name: 'report_structure',
  description: 'Report the structural analysis of the draft.',
  input_schema: {
    type: 'object',
    properties: {
      thesisFound: {
        type: 'boolean',
        description: 'Whether the draft contains a clear central thesis / main claim.'
      },
      thesis: {
        type: 'string',
        description:
          "The one sentence that best captures the draft's main argument (quote or lightly paraphrase). Empty string if none is present."
      },
      outline: {
        type: 'array',
        description: 'One entry per meaningful block, in document order — the reverse outline.',
        items: {
          type: 'object',
          properties: {
            index: { type: 'integer', description: 'The block index this describes.' },
            role: { type: 'string', enum: ROLES, description: 'The structural role this block plays.' },
            oneLine: {
              type: 'string',
              description: 'A short plain-language description of what this block actually does (max ~12 words).'
            }
          },
          required: ['index', 'role', 'oneLine']
        }
      },
      notes: {
        type: 'array',
        description:
          'Up to 6 structural observations, most important first. About structure only — never grammar, spelling, or word choice.',
        items: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['gap', 'order', 'mismatch', 'flow', 'strength'],
              description:
                'gap = something missing (e.g. no hook, claim without evidence); order = something out of sequence / buried; mismatch = intro and conclusion or thesis and body disagree; flow = weak or missing transition; strength = something the structure does well.'
            },
            message: {
              type: 'string',
              description: 'The observation, phrased as a helpful nudge. Reference block numbers where useful.'
            },
            blockIndex: {
              type: 'integer',
              description: 'The block the note points at, or -1 if it concerns the whole document.'
            }
          },
          required: ['type', 'message', 'blockIndex']
        }
      }
    },
    required: ['thesisFound', 'thesis', 'outline', 'notes']
  }
}

const SYSTEM = `You are the "Structure Mirror" inside a research-writing app. You are given a draft that has been split into numbered blocks (headings and paragraphs). Your job is to reflect the STRUCTURE of the writing back to the author, and gently coach — not to rewrite their words or fix grammar.

Do three things via the report_structure tool:
1. Identify the thesis — the single sentence carrying the main argument. If there isn't a clear one, set thesisFound false (that absence is itself useful feedback).
2. Build a reverse outline: for every meaningful block, name the structural role it plays and describe in a few words what it actually does. Roles: hook, background, thesis, claim, evidence, analysis, counterpoint, transition, conclusion, other.
3. Give up to 6 structural notes, most important first. Good notes point at: a missing hook, a buried or missing thesis, a claim with no supporting evidence, evidence with no analysis, points that would land better in a different order, an introduction and conclusion that don't match, missing transitions, or a genuine structural strength.

Rules:
- Comment on STRUCTURE and ARGUMENT ONLY. Never mention spelling, grammar, or typos.
- Blocks flagged placeholder:true are unfilled template hints the author hasn't written yet — treat them as "still to write", and it's fair to note a section is still empty.
- Be specific and refer to block numbers. Be encouraging but honest. Keep every string short.`

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' }
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
  if (!apiKey) return json({ error: 'ANTHROPIC_API_KEY is not set on the server.' }, 500)

  let payload: { title?: string; blocks?: InBlock[] }
  try {
    payload = await req.json()
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400)
  }

  const blocks = Array.isArray(payload.blocks) ? payload.blocks.slice(0, 120) : []
  if (blocks.length === 0) return json({ error: 'Nothing to analyze yet — write something first.' }, 400)

  const rendered = blocks
    .map((b) => {
      const tag = b.type === 'heading' ? `H${b.level ?? 2}` : 'P'
      const flag = b.placeholder ? ' [unfilled template hint]' : ''
      return `[${b.index}] (${tag})${flag} ${b.text}`
    })
    .join('\n')

  const userContent = `Title: ${payload.title || '(untitled)'}\n\nBlocks:\n${rendered}`

  let anthropicRes: Response
  try {
    anthropicRes = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM,
        tools: [OUTPUT_TOOL],
        tool_choice: { type: 'tool', name: 'report_structure' },
        messages: [{ role: 'user', content: userContent }]
      })
    })
  } catch (err) {
    return json({ error: 'Could not reach the analysis service: ' + String(err) }, 502)
  }

  if (!anthropicRes.ok) {
    const detail = await anthropicRes.text()
    return json({ error: `Analysis service error (${anthropicRes.status}): ${detail}` }, 502)
  }

  const data = await anthropicRes.json()
  const toolUse = (data.content || []).find((c: { type: string }) => c.type === 'tool_use')
  if (!toolUse) return json({ error: 'The model did not return a structured result.' }, 502)

  return json(toolUse.input)
})

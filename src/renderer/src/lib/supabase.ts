import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { AppSettings, DiscoverPaper, Researcher } from '../types'
import { samplePapers, sampleResearchers } from './sampleData'

let client: SupabaseClient | null = null
let configured = false

export function initSupabase(settings: AppSettings): boolean {
  if (settings.supabaseUrl && settings.supabaseAnonKey) {
    try {
      client = createClient(settings.supabaseUrl, settings.supabaseAnonKey, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      })
      configured = true
      return true
    } catch {
      client = null
      configured = false
    }
  } else {
    client = null
    configured = false
  }
  return configured
}

export function isCloudConfigured(): boolean {
  return configured
}

export function getClient(): SupabaseClient | null {
  return client
}

export type SortKey = 'views' | 'citations' | 'followers' | 'recent'

export interface DiscoverResult {
  papers: DiscoverPaper[]
  researchers: Record<string, Researcher>
  source: 'cloud' | 'sample'
}

/**
 * Fetch discover papers. Uses the cloud backend if configured, otherwise the
 * bundled sample dataset so the feature always works.
 */
export async function fetchDiscover(opts: {
  search?: string
  sort: SortKey
}): Promise<DiscoverResult> {
  if (configured && client) {
    try {
      return await fetchFromCloud(client, opts)
    } catch (err) {
      console.warn('Cloud fetch failed, using sample data', err)
    }
  }
  return fetchFromSample(opts)
}

async function fetchFromCloud(
  c: SupabaseClient,
  opts: { search?: string; sort: SortKey }
): Promise<DiscoverResult> {
  const { data: researchersData } = await c.from('researchers').select('*')
  const researchers: Record<string, Researcher> = {}
  ;(researchersData || []).forEach((r: any) => {
    researchers[r.id] = {
      id: r.id,
      name: r.name,
      affiliation: r.affiliation,
      followers: r.followers ?? 0,
      papers: r.papers ?? 0
    }
  })

  let query = c.from('papers').select('*')
  if (opts.search) query = query.ilike('title', `%${opts.search}%`)

  const orderColumn =
    opts.sort === 'recent' ? 'year' : opts.sort === 'followers' ? 'views' : opts.sort
  query = query.order(orderColumn, { ascending: false }).limit(100)

  const { data: papersData, error } = await query
  if (error) throw error

  let papers: DiscoverPaper[] = (papersData || []).map((p: any) => ({
    id: p.id,
    title: p.title,
    abstract: p.abstract ?? '',
    authors: p.authors ?? [],
    researcherId: p.researcher_id,
    year: p.year ?? 0,
    venue: p.venue ?? '',
    views: p.views ?? 0,
    citations: p.citations ?? 0,
    url: p.url ?? undefined,
    tags: p.tags ?? []
  }))

  papers = sortPapers(papers, researchers, opts.sort)
  return { papers, researchers, source: 'cloud' }
}

function fetchFromSample(opts: { search?: string; sort: SortKey }): DiscoverResult {
  const researchers: Record<string, Researcher> = {}
  sampleResearchers.forEach((r) => (researchers[r.id] = r))

  let papers = [...samplePapers]
  if (opts.search) {
    const q = opts.search.toLowerCase()
    papers = papers.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.abstract.toLowerCase().includes(q) ||
        p.authors.some((a) => a.toLowerCase().includes(q)) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    )
  }
  papers = sortPapers(papers, researchers, opts.sort)
  return { papers, researchers, source: 'sample' }
}

function sortPapers(
  papers: DiscoverPaper[],
  researchers: Record<string, Researcher>,
  sort: SortKey
): DiscoverPaper[] {
  const arr = [...papers]
  switch (sort) {
    case 'views':
      arr.sort((a, b) => b.views - a.views)
      break
    case 'citations':
      arr.sort((a, b) => b.citations - a.citations)
      break
    case 'recent':
      arr.sort((a, b) => b.year - a.year)
      break
    case 'followers':
      arr.sort(
        (a, b) =>
          (researchers[b.researcherId]?.followers ?? 0) -
          (researchers[a.researcherId]?.followers ?? 0)
      )
      break
  }
  return arr
}

/** Best-effort view increment when a paper is opened. No-op in sample mode. */
export async function registerView(paperId: string): Promise<void> {
  if (!configured || !client) return
  try {
    await client.rpc('increment_views', { paper_id: paperId })
  } catch {
    /* ignore — telemetry is non-critical */
  }
}

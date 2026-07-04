import type { AuthUser } from '../types'
import { getClient, isCloudConfigured } from './supabase'

const LOCAL_KEY = 'researchdesk.localUser'

export function getLocalUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function setLocalUser(user: AuthUser | null): void {
  if (user) localStorage.setItem(LOCAL_KEY, JSON.stringify(user))
  else localStorage.removeItem(LOCAL_KEY)
}

export function continueLocally(): AuthUser {
  const user: AuthUser = { id: 'local', name: 'Local user', provider: 'local' }
  setLocalUser(user)
  return user
}

/** Restore an existing session (Supabase) or the saved local user. */
export async function restoreSession(): Promise<AuthUser | null> {
  if (isCloudConfigured()) {
    const c = getClient()
    const { data } = (await c?.auth.getSession()) || { data: { session: null } }
    const s = data.session
    if (s?.user) return toUser(s.user)
  }
  return getLocalUser()
}

function toUser(u: { id: string; email?: string; user_metadata?: Record<string, unknown> }): AuthUser {
  const meta = u.user_metadata || {}
  return {
    id: u.id,
    name: (meta.full_name as string) || (meta.name as string) || u.email || 'Researcher',
    email: u.email,
    provider: 'google',
    avatarUrl: meta.avatar_url as string | undefined
  }
}

/**
 * Sign in with Google through Supabase using a localhost loopback redirect.
 * Requires a configured Supabase project with the Google provider enabled and
 * `http://127.0.0.1` allowed as a redirect URL.
 */
export async function signInWithGoogle(): Promise<AuthUser> {
  const c = getClient()
  if (!isCloudConfigured() || !c) {
    throw new Error('Connect a Supabase project in Settings to enable Google sign-in.')
  }

  const { port } = await window.api.auth.start()
  const redirectTo = `http://127.0.0.1:${port}`

  const { data, error } = await c.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true }
  })
  if (error || !data?.url) {
    await window.api.auth.cancel()
    throw error || new Error('Could not start Google sign-in')
  }

  await window.api.openExternal(data.url)

  const callbackUrl = await window.api.auth.await()
  const code = new URL(callbackUrl).searchParams.get('code')
  if (!code) throw new Error('Sign-in was cancelled or failed')

  const { data: sessionData, error: exchangeError } = await c.auth.exchangeCodeForSession(code)
  if (exchangeError || !sessionData.session) {
    throw exchangeError || new Error('Could not complete sign-in')
  }

  const user = toUser(sessionData.session.user)
  setLocalUser(null) // prefer the real session
  return user
}

export async function signOut(): Promise<void> {
  const c = getClient()
  if (isCloudConfigured() && c) {
    try {
      await c.auth.signOut()
    } catch {
      /* ignore */
    }
  }
  setLocalUser(null)
}

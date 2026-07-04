import { useState } from 'react'
import type { AuthUser } from '../types'
import { continueLocally, signInWithGoogle } from '../lib/auth'
import { isCloudConfigured } from '../lib/supabase'
import LogoMark from './LogoMark'

interface Props {
  onSignedIn: (user: AuthUser) => void
  onOpenSettings: () => void
}

function GoogleGlyph(): JSX.Element {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.6 9.2c0-.6-.05-1.18-.15-1.74H9v3.3h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.64-3.88 2.64-6.54Z"
        opacity=".95"
      />
      <path
        fill="currentColor"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.95v2.32A9 9 0 0 0 9 18Z"
        opacity=".75"
      />
      <path
        fill="currentColor"
        d="M3.97 10.72A5.4 5.4 0 0 1 3.97 7.3V4.97H.95a9 9 0 0 0 0 8.06l3.02-2.31Z"
        opacity=".55"
      />
      <path
        fill="currentColor"
        d="M9 3.58c1.32 0 2.5.46 3.44 1.35l2.58-2.58A8.99 8.99 0 0 0 .95 4.97l3.02 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
        opacity=".85"
      />
    </svg>
  )
}

export default function AuthScreen({ onSignedIn, onOpenSettings }: Props): JSX.Element {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cloud = isCloudConfigured()

  const google = async (): Promise<void> => {
    setError(null)
    setLoading(true)
    try {
      const user = await signInWithGoogle()
      onSignedIn(user)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-bg">
      <div className="w-full max-w-sm px-8 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-line text-txt">
          <LogoMark size={42} />
        </div>
        <h1 className="font-display text-3xl font-bold text-txt">ResearchDesk</h1>
        <p className="mt-2 text-sm text-mut">Write research papers and discover the work of others.</p>

        <div className="mt-8 space-y-3">
          <button
            onClick={google}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-50"
          >
            <GoogleGlyph />
            {loading ? 'Opening browser…' : 'Continue with Google'}
          </button>

          <button
            onClick={() => onSignedIn(continueLocally())}
            className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm font-medium text-txt transition hover:bg-panel2"
          >
            Continue without an account
          </button>
        </div>

        {error && <p className="mt-4 text-xs text-mut">{error}</p>}

        {!cloud && (
          <p className="mt-6 text-xs text-faint">
            Google sign-in needs a free Supabase project.{' '}
            <button onClick={onOpenSettings} className="underline">
              Set it up in Settings
            </button>
            , or continue without an account to use ResearchDesk locally.
          </p>
        )}
      </div>
    </div>
  )
}

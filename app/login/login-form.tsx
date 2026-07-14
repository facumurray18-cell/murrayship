'use client'

import { useActionState, useState } from 'react'
import { login, signup } from '@/app/actions/auth'

export default function LoginForm() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [loginState, loginAction, loginPending] = useActionState(login, undefined)
  const [signupState, signupAction, signupPending] = useActionState(signup, undefined)

  const state = mode === 'login' ? loginState : signupState
  const action = mode === 'login' ? loginAction : signupAction
  const pending = mode === 'login' ? loginPending : signupPending

  return (
    <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8">
      <div className="flex flex-col items-center gap-2 mb-6">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--champagne-dark)]/40 text-2xl font-serif font-bold text-[var(--champagne)]"
          style={{ background: 'linear-gradient(160deg, #262a3a, var(--logo-bg))' }}
        >
          M
        </span>
        <span className="font-semibold text-lg tracking-tight text-[var(--foreground)]">
          Murrayship
        </span>
      </div>
      <h1 className="text-xl font-semibold mb-6 text-[var(--foreground)] text-center">
        {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
      </h1>

      <form action={action} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-[var(--foreground)]">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium text-[var(--foreground)]">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
          />
        </div>

        {state?.error && <p className="text-sm text-[var(--danger)]">{state.error}</p>}
        {state?.message && <p className="text-sm text-[var(--success)]">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] px-3 py-2 text-sm font-medium disabled:opacity-50"
        >
          {pending ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Registrarme'}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
        className="mt-4 text-sm text-[var(--muted)] hover:text-[var(--foreground)] hover:underline"
      >
        {mode === 'login' ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}
      </button>
    </div>
  )
}

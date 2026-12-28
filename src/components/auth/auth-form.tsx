'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation } from '@tanstack/react-query'
import { TileButton } from '@/components/brand/tile-button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/client-api'

const COPY = {
  register: {
    title: 'Create your account',
    intro: 'It saves your progress and streak on every device.',
    submit: 'Create account',
    pending: 'Creating account…',
    next: '/welcome',
    other: { text: 'Already have an account?', link: 'Sign in', href: '/login' },
  },
  login: {
    title: 'Welcome back',
    intro: 'Sign in to pick up where you left off.',
    submit: 'Sign in',
    pending: 'Signing in…',
    next: '/learn',
    other: { text: 'New here?', link: 'Create an account', href: '/register' },
  },
}

const fieldClass = 'h-12 rounded-xl bg-card text-base md:text-base'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const copy = COPY[mode]
  const [showPassword, setShowPassword] = useState(false)

  const submit = useMutation({
    mutationFn: (form: FormData) =>
      api(`/api/auth/${mode}`, {
        method: 'POST',
        body: {
          ...Object.fromEntries(form),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      }),
    // A full page load, so nothing from a previous account stays in memory.
    onSuccess: () => window.location.assign(copy.next),
  })
  const busy = submit.isPending || submit.isSuccess

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="mt-2 text-muted-foreground">{copy.intro}</p>

      <form
        // If this is submitted before the page is interactive, POST keeps the password out of the URL.
        method="post"
        className="mt-8 space-y-5"
        onSubmit={(event) => {
          event.preventDefault()
          submit.mutate(new FormData(event.currentTarget))
        }}
      >
        {mode === 'register' && (
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" autoComplete="name" required maxLength={60} className={fieldClass} />
            <p className="text-sm text-muted-foreground">Other learners see this on the leaderboard.</p>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required maxLength={190} className={fieldClass} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              className="rounded px-1 py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={mode === 'register' ? 8 : undefined}
            maxLength={200}
            className={fieldClass}
          />
          {mode === 'register' && <p className="text-sm text-muted-foreground">Use at least 8 characters.</p>}
        </div>

        {submit.error && (
          <p role="alert" className="font-medium text-destructive">
            {submit.error.message}
          </p>
        )}

        <TileButton type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? copy.pending : copy.submit}
        </TileButton>
      </form>

      <p className="mt-6 text-center text-muted-foreground">
        {copy.other.text}{' '}
        <Link href={copy.other.href} className="font-semibold text-primary underline-offset-4 hover:underline">
          {copy.other.link}
        </Link>
      </p>
    </div>
  )
}

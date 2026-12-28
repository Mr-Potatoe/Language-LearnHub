'use client'

import { useEffect } from 'react'
import { TileButton } from '@/components/brand/tile-button'

export default function ErrorPage({ error }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error])

  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold">This page could not load</h1>
      <p className="max-w-sm text-muted-foreground">
        The database may be offline. Your saved progress is safe. Try again in a moment.
      </p>
      <TileButton className="mt-3" onClick={() => window.location.reload()}>
        Try again
      </TileButton>
    </main>
  )
}

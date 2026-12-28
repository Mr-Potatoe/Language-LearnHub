import Link from 'next/link'
import { TileButton } from '@/components/brand/tile-button'

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold">We could not find that page</h1>
      <p className="max-w-sm text-muted-foreground">The link may be old or mistyped.</p>
      <TileButton asChild className="mt-3">
        <Link href="/learn">Go to your lessons</Link>
      </TileButton>
    </main>
  )
}

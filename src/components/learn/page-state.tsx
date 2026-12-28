import { TileButton } from '@/components/brand/tile-button'
import { Skeleton } from '@/components/ui/skeleton'

export function PageHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      {children && <p className="mt-2 max-w-xl text-muted-foreground">{children}</p>}
    </header>
  )
}

/** Placeholder while a page loads, or the error with a way to retry. */
export function PageState({ error, retry }: { error?: Error | null; retry?: () => void }) {
  if (error) {
    return (
      <div role="alert" className="grid justify-items-center gap-4 py-20 text-center">
        <p className="max-w-sm">{error.message}</p>
        {retry && <TileButton onClick={retry}>Try again</TileButton>}
      </div>
    )
  }
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-10 w-48 bg-muted" />
      <Skeleton className="h-28 w-full rounded-2xl bg-muted" />
      <Skeleton className="h-64 w-full rounded-2xl bg-muted" />
    </div>
  )
}

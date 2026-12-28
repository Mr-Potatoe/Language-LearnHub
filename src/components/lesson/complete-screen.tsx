'use client'

import Link from 'next/link'
import { Star } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import { TargetText } from '@/components/learn/target-text'
import { GoalBar } from '@/components/learn/today-panel'
import type { Course, Item, Tile } from '@/content'
import type { SessionOutcome } from '@/lib/progress'

const MOSAIC: Tile[] = ['saffron', 'teal', 'pomegranate', 'teal', 'lapis', 'teal', 'pomegranate', 'teal', 'saffron']

export function CompleteScreen({
  course,
  items,
  missed,
  tile,
  outcome,
  error,
  onRetry,
  exitHref,
}: {
  course: Course
  items: Item[]
  missed: ReadonlySet<string>
  tile: Tile
  outcome?: SessionOutcome
  error: Error | null
  onRetry: () => void
  exitHref: string
}) {
  const correct = items.filter((i) => !missed.has(i.id)).length

  return (
    <main data-tile={tile} className="mx-auto flex min-h-dvh max-w-lg flex-col gap-8 px-5 py-10">
      <div aria-hidden className="mx-auto grid grid-cols-3">
        {MOSAIC.map((color, i) => (
          <span key={i} data-tile={color} className="animate-lay" style={{ animationDelay: `${i * 70}ms` }}>
            <Star className="size-16 text-tile" />
          </span>
        ))}
      </div>

      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          {missed.size === 0 ? 'Not a single mistake' : 'Lesson complete'}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {correct} of {items.length} right the first time
        </p>
      </div>

      {error ? (
        <div role="alert" className="space-y-4 rounded-2xl border-2 border-destructive bg-card p-5">
          <p className="font-semibold">Your result is not saved yet</p>
          <p>{error.message}</p>
          <TileButton onClick={onRetry}>Save again</TileButton>
        </div>
      ) : (
        <div aria-live="polite" className="min-h-32 space-y-5 rounded-2xl border bg-card p-5">
          {outcome ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-2xl font-semibold tabular-nums">+{outcome.xpEarned} XP</p>
                <p className="font-medium">
                  {outcome.snapshot.stats.streak > 0 && `${outcome.snapshot.stats.streak}-day streak`}
                </p>
              </div>
              <GoalBar xp={outcome.snapshot.stats.todayXp} goal={outcome.snapshot.user.dailyGoal} />
            </>
          ) : (
            <p className="text-muted-foreground">Saving your result…</p>
          )}
        </div>
      )}

      <section>
        <h2 className="mb-2 font-semibold">In this session</h2>
        <ul>
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 border-b py-2">
              <span>
                {item.gloss}
                {missed.has(item.id) && <span className="block text-sm text-muted-foreground">Coming back soon</span>}
              </span>
              <TargetText course={course} className="text-2xl">
                {item.target}
              </TargetText>
            </li>
          ))}
        </ul>
      </section>

      <TileButton asChild size="lg" className="mt-auto w-full">
        <Link href={exitHref} replace>
          Continue
        </Link>
      </TileButton>
    </main>
  )
}

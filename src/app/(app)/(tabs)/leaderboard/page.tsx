'use client'

import { useQuery } from '@tanstack/react-query'
import { Star } from '@/components/brand/star'
import { PageHeading, PageState } from '@/components/learn/page-state'
import { api } from '@/lib/client-api'
import type { Leaderboard } from '@/lib/learning'
import { cn } from '@/lib/utils'

const MEDAL = ['saffron', 'teal', 'pomegranate']

export default function LeaderboardPage() {
  const board = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api<Leaderboard>('/api/leaderboard'),
    staleTime: 0,
  })
  if (!board.data) return <PageState error={board.error} retry={() => board.refetch()} />

  const { rows, me } = board.data
  return (
    <div className="max-w-xl">
      <PageHeading title="This week’s ranking">Most XP since Monday, across every language.</PageHeading>
      {!me && <p className="mb-6 rounded-xl bg-muted p-4">Finish a lesson this week to join the ranking.</p>}
      {me && me.rank > rows.length && (
        <p className="mb-6 rounded-xl bg-muted p-4">
          You are number {me.rank} with {me.xp} XP.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="text-muted-foreground">Nobody has earned XP yet this week.</p>
      ) : (
        <ol>
          {rows.map((row, i) => (
            <li
              key={i}
              aria-current={row.isMe ? 'true' : undefined}
              className={cn('flex items-center gap-4 border-b px-3 py-3', row.isMe && 'rounded-xl border-transparent bg-tile-soft')}
            >
              <span data-tile={MEDAL[row.rank - 1]} className="relative grid size-11 shrink-0 place-items-center">
                {row.rank <= 3 && <Star className="absolute size-11 text-tile" />}
                <span className={cn('relative font-semibold tabular-nums', row.rank <= 3 && 'text-tile-ink')}>{row.rank}</span>
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">
                {row.name}
                {row.isMe && <span className="text-muted-foreground"> (you)</span>}
              </span>
              <span className="tabular-nums">{row.xp} XP</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

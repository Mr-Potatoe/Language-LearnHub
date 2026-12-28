'use client'

import Link from 'next/link'
import { Star } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import type { Course } from '@/content'
import { nextLesson, type Snapshot } from '@/lib/progress'
import { cn } from '@/lib/utils'

const weekday = (date: string, style: 'narrow' | 'long') =>
  new Intl.DateTimeFormat('en', { weekday: style, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

export function GoalBar({ xp, goal }: { xp: number; goal: number }) {
  return (
    <div data-tile="saffron">
      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span className="font-medium">{xp >= goal ? 'Daily goal reached' : 'Daily goal'}</span>
        <span className="text-muted-foreground tabular-nums">
          {xp} / {goal} XP
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Daily goal"
        aria-valuenow={Math.min(xp, goal)}
        aria-valuemin={0}
        aria-valuemax={goal}
        className="h-3 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-tile transition-[width] duration-700"
          style={{ width: `${Math.min(100, (xp / goal) * 100)}%` }}
        />
      </div>
    </div>
  )
}

/** Today at a glance: what to do next, the daily goal and the week's streak. */
export function TodayPanel({ learner, course }: { learner: Snapshot; course: Course }) {
  const { stats, week, user } = learner
  const next = nextLesson(course, learner.lessons)

  return (
    <section aria-label="Today" className="space-y-6 rounded-2xl border bg-card p-5">
      {next ? (
        <div>
          <p className="text-sm text-muted-foreground">Next lesson</p>
          <p className="mb-4 text-lg font-semibold">{next.title}</p>
          <TileButton asChild className="w-full">
            <Link href={`/lesson/${next.id}`}>{stats.lessonsDone === 0 ? 'Start' : 'Continue'}</Link>
          </TileButton>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-lg font-semibold">You finished every {course.name} lesson</p>
          <TileButton asChild className="w-full">
            <Link href="/practice">Keep it fresh</Link>
          </TileButton>
        </div>
      )}

      <GoalBar xp={stats.todayXp} goal={user.dailyGoal} />

      <div>
        <p className="mb-3 text-sm font-medium">
          {stats.streak > 0 ? `${stats.streak}-day streak` : 'Finish a lesson to start a streak'}
        </p>
        <ol className="flex justify-between">
          {week.map(({ date, xp }) => (
            <li key={date} data-tile="saffron" className="grid justify-items-center gap-1">
              <Star outline={xp === 0} className={cn('size-7', xp > 0 ? 'text-tile' : 'text-input')} />
              <span aria-hidden className="text-xs text-muted-foreground">
                {weekday(date, 'narrow')}
              </span>
              <span className="sr-only">
                {weekday(date, 'long')}: {xp} XP
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

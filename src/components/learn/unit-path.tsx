'use client'

import Link from 'next/link'
import { Check, Lock, Play } from 'lucide-react'
import { Star } from '@/components/brand/star'
import { TargetText } from '@/components/learn/target-text'
import type { Course, Unit } from '@/content'
import { isLessonOpen, type LessonRecord } from '@/lib/progress'
import { cn } from '@/lib/utils'

const WIDTH = 300
const ROW = 148
const STAR = 88
const SWING = [0, 64, 0, -64]

/** One unit: a glazed header, then its lessons as stars along a winding path. */
export function UnitPath({
  course,
  unit,
  done,
  nextId,
}: {
  course: Course
  unit: Unit
  done: Record<string, LessonRecord>
  nextId?: string
}) {
  const completed = unit.lessons.filter((l) => l.id in done).length
  const points = unit.lessons.map((_, i) => ({ x: WIDTH / 2 + SWING[i % SWING.length], y: i * ROW + STAR / 2 }))

  return (
    <section data-tile={unit.tile} aria-labelledby={`unit-${unit.id}`}>
      <header className="flex items-center justify-between gap-4 rounded-2xl bg-tile p-5 text-tile-ink sm:px-6">
        <div>
          <h2 id={`unit-${unit.id}`} className="text-xl font-semibold">
            {unit.title}
          </h2>
          <p className="mt-1 text-sm">{unit.description}</p>
          <p className="mt-2 text-sm font-medium tabular-nums">
            {completed} of {unit.lessons.length} lessons
          </p>
        </div>
        <TargetText course={course} className="shrink-0 text-3xl sm:text-4xl">
          {unit.nativeTitle}
        </TargetText>
      </header>

      <div className="relative mx-auto mt-8 mb-4" style={{ width: WIDTH, height: unit.lessons.length * ROW }}>
        <svg aria-hidden width={WIDTH} height={unit.lessons.length * ROW} className="absolute inset-0 text-input">
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="1 12"
          />
        </svg>
        <ol>
          {unit.lessons.map((lesson, i) => {
            const isDone = lesson.id in done
            const isOpen = isLessonOpen(unit, i, done)
            const isNext = lesson.id === nextId
            const Icon = isDone ? Check : isOpen ? Play : Lock
            const state = isDone ? `Done, best ${done[lesson.id].bestAccuracy}%` : isOpen ? 'Ready' : 'Locked'
            const node = (
              <>
                <span className="relative grid place-items-center transition-transform group-hover:scale-105 group-active:scale-95">
                  {isNext && <Star outline className="absolute size-[6.75rem] text-tile motion-safe:animate-pulse" />}
                  <Star className={cn('size-22', isDone || isNext ? 'text-tile' : isOpen ? 'text-tile-soft' : 'text-muted')} />
                  {!isDone && !isNext && isOpen && <Star outline className="absolute size-22 text-tile" />}
                  <Icon
                    className={cn(
                      'absolute size-8',
                      isDone || isNext ? 'text-tile-ink' : isOpen ? 'text-foreground' : 'text-muted-foreground'
                    )}
                    strokeWidth={2.5}
                  />
                </span>
                <span className="mt-2 rounded bg-background px-1.5 text-center text-sm leading-tight font-semibold">
                  {lesson.title}
                  <span className="sr-only">. {state}</span>
                </span>
              </>
            )
            return (
              <li
                key={lesson.id}
                className="absolute w-36 -translate-x-1/2"
                style={{ left: points[i].x, top: i * ROW }}
              >
                {isOpen ? (
                  <Link
                    id={isNext ? 'next-lesson' : undefined}
                    href={`/lesson/${lesson.id}`}
                    className="group flex scroll-my-48 flex-col items-center rounded-xl"
                  >
                    {node}
                  </Link>
                ) : (
                  <div className="flex flex-col items-center text-muted-foreground">{node}</div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

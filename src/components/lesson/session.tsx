'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { TileButton } from '@/components/brand/tile-button'
import { PageState } from '@/components/learn/page-state'
import { Player } from '@/components/lesson/player'
import type { Course, Lesson, Tile } from '@/content'
import { useLearning } from '@/hooks/use-learner'
import { useSpeech } from '@/hooks/use-speech'
import { api } from '@/lib/client-api'
import { buildLessonSteps, buildPracticeSteps } from '@/lib/exercises'
import { findLesson, isLessonOpen, type ItemResult, type SessionOutcome } from '@/lib/progress'

function Message({ title, children, href, action }: { title: string; children: React.ReactNode; href: string; action: string }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="max-w-sm text-muted-foreground">{children}</p>
      <TileButton asChild className="mt-3">
        <Link href={href}>{action}</Link>
      </TileButton>
    </main>
  )
}

const Waiting = (props: { error?: Error | null; retry?: () => void }) => (
  <div className="mx-auto max-w-2xl px-4 py-6 sm:px-8">
    <PageState {...props} />
  </div>
)

interface ReadyProps {
  course: Course
  canListen: boolean
  speak: (text: string) => boolean | Promise<boolean>
}

/** Mounted once everything is loaded, so the random steps are chosen exactly once. */
function LessonPlayer({ course, lesson, tile, canListen, speak }: ReadyProps & { lesson: Lesson; tile: Tile }) {
  const [steps] = useState(() => buildLessonSteps(course, lesson, { canListen }))
  const submit = useCallback(
    (results: ItemResult[]) =>
      api<SessionOutcome>('/api/lessons/complete', { method: 'POST', body: { lessonId: lesson.id, results } }),
    [lesson.id]
  )
  return (
    <Player course={course} steps={steps} itemIds={lesson.itemIds} tile={tile} exitHref="/learn" speak={speak} submit={submit} />
  )
}

export function LessonSession({ lessonId }: { lessonId: string }) {
  const { learner, course, error, retry } = useLearning()
  const { status, speak } = useSpeech(course?.speechLocale)
  if (!learner || !course || status === 'checking') return <Waiting error={error} retry={retry} />

  const found = findLesson(course, lessonId)
  if (!found) {
    return (
      <Message title="We could not find that lesson" href="/learn" action="See all lessons">
        It may belong to a different language.
      </Message>
    )
  }
  if (!isLessonOpen(found.unit, found.index, learner.lessons)) {
    const previous = found.unit.lessons[found.index - 1]
    return (
      <Message title="This lesson is still locked" href="/learn" action="See all lessons">
        Finish “{previous.title}” to open it.
      </Message>
    )
  }
  return (
    <LessonPlayer course={course} lesson={found.lesson} tile={found.unit.tile} canListen={status === 'ready'} speak={speak} />
  )
}

function PracticePlayer({ course, itemIds, canListen, speak }: ReadyProps & { itemIds: string[] }) {
  const [ids] = useState(itemIds)
  const [steps] = useState(() => buildPracticeSteps(course, ids, { canListen }))
  const submit = useCallback(
    (results: ItemResult[]) => api<SessionOutcome>('/api/practice', { method: 'POST', body: { results } }),
    []
  )
  return (
    <Player course={course} steps={steps} itemIds={ids} tile="lapis" exitHref="/practice" speak={speak} submit={submit} />
  )
}

export function PracticeSession() {
  const { course, error, retry } = useLearning()
  const { status, speak } = useSpeech(course?.speechLocale)
  const practice = useQuery({
    queryKey: ['practice-items'],
    queryFn: () => api<{ itemIds: string[] }>('/api/practice'),
    staleTime: Infinity,
    // Every visit starts a fresh session.
    gcTime: 0,
  })
  if (!course || !practice.data || status === 'checking') {
    return <Waiting error={error ?? practice.error} retry={practice.error ? () => practice.refetch() : retry} />
  }
  if (practice.data.itemIds.length === 0) {
    return (
      <Message title="Nothing to practise yet" href="/learn" action="Go to lessons">
        Finish your first lesson, then come back to practise what you learned.
      </Message>
    )
  }
  return <PracticePlayer course={course} itemIds={practice.data.itemIds} canListen={status === 'ready'} speak={speak} />
}

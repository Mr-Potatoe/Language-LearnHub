'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { TileButton } from '@/components/brand/tile-button'
import { TargetText } from '@/components/learn/target-text'
import { CompleteScreen } from '@/components/lesson/complete-screen'
import {
  ChoiceStep,
  IntroStep,
  MatchStep,
  TilesStep,
  TraceStep,
  useEnterKey,
  type Answer,
  type StepProps,
} from '@/components/lesson/steps'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Course, Tile } from '@/content'
import { shuffle, type Step } from '@/lib/exercises'
import { learnerKey, type ItemResult, type SessionOutcome } from '@/lib/progress'
import { playSound } from '@/lib/sounds'

interface PlayerProps {
  course: Course
  steps: Step[]
  itemIds: string[]
  tile: Tile
  exitHref: string
  speak: (text: string) => boolean | Promise<boolean>
  submit: (results: ItemResult[]) => Promise<SessionOutcome>
}

function StepView(props: Omit<StepProps<Step['type']>, 'step'> & { step: Step }) {
  const { step, ...rest } = props
  switch (step.type) {
    case 'intro':
      return <IntroStep step={step} {...rest} />
    case 'choice':
      return <ChoiceStep step={step} {...rest} />
    case 'match':
      return <MatchStep step={step} {...rest} />
    case 'build':
    case 'spell':
      return <TilesStep step={step} {...rest} />
    case 'trace':
      return <TraceStep step={step} {...rest} />
  }
}

function Feedback({ step, course, correct, onNext }: { step: Step; course: Course; correct: boolean; onNext: () => void }) {
  useEnterKey(onNext, true)
  const item = step.type === 'match' ? null : step.item
  return (
    <div
      role="status"
      data-tile={correct ? 'teal' : 'pomegranate'}
      className="sticky bottom-0 -mx-4 animate-in border-t-2 border-tile bg-tile-soft px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] duration-200 slide-in-from-bottom-4 sm:-mx-8 sm:px-8"
    >
      <p className="text-lg font-semibold">{correct ? 'Correct' : 'Not quite. You will see this one again.'}</p>
      {item && (
        <p className="mt-1 mb-4 flex flex-wrap items-baseline gap-x-3">
          <TargetText course={course} className="text-2xl">
            {item.target}
          </TargetText>
          <span>{[...new Set([item.translit, item.gloss])].filter(Boolean).join(' · ')}</span>
        </p>
      )}
      <TileButton size="lg" className={item ? 'w-full' : 'mt-4 w-full'} onClick={onNext}>
        Continue
      </TileButton>
    </div>
  )
}

/** Runs a list of steps. Missed steps come back at the end until they are right. */
export function Player({ course, steps, itemIds, tile, exitHref, speak, submit }: PlayerProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [queue, setQueue] = useState(steps)
  const [index, setIndex] = useState(0)
  const [cleared, setCleared] = useState(0)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [missed, setMissed] = useState<ReadonlySet<string>>(new Set())
  const [finished, setFinished] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const save = useMutation({
    mutationFn: () => submit(itemIds.map((itemId) => ({ itemId, correct: !missed.has(itemId) }))),
    onSuccess: ({ snapshot }) => queryClient.setQueryData(learnerKey, snapshot),
  })

  const advance = () => {
    setAnswer(null)
    if (index + 1 < queue.length) {
      setIndex(index + 1)
      window.scrollTo({ top: 0 })
      return
    }
    setFinished(true)
    playSound('finish')
    save.mutate()
  }

  const onAnswer = (result: Answer) => {
    playSound(result.correct ? 'correct' : 'wrong')
    setAnswer(result)
    if (result.missed.length > 0) setMissed(new Set([...missed, ...result.missed]))
    if (result.correct) {
      setCleared(cleared + 1)
    } else {
      const step = queue[index]
      const again = step.type === 'choice' ? { ...step, options: shuffle(step.options) } : step
      setQueue([...queue, again])
    }
  }

  const onSkip = () => {
    setCleared(cleared + 1)
    advance()
  }

  if (finished) {
    return (
      <CompleteScreen
        course={course}
        items={itemIds.map((id) => course.items[id])}
        missed={missed}
        tile={tile}
        outcome={save.data}
        error={save.error}
        onRetry={() => save.mutate()}
        exitHref={exitHref}
      />
    )
  }

  const step = queue[index]

  return (
    <div data-tile={tile} className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 sm:px-8">
      <header className="flex items-center gap-3 pt-4">
        <TileButton
          variant="quiet"
          size="icon"
          aria-label="Leave lesson"
          className="-ml-2"
          onClick={() => (index === 0 ? router.push(exitHref) : setLeaving(true))}
        >
          <X className="size-6" />
        </TileButton>
        <div
          role="progressbar"
          aria-label="Lesson progress"
          aria-valuenow={cleared}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          className="h-3 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-tile transition-[width] duration-500"
            style={{ width: `${(cleared / steps.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <StepView
          key={index}
          step={step}
          course={course}
          speak={speak}
          locked={answer !== null}
          onAnswer={onAnswer}
          onSkip={onSkip}
        />
        {answer && <Feedback step={step} course={course} correct={answer.correct} onNext={advance} />}
      </main>

      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave this lesson?</AlertDialogTitle>
            <AlertDialogDescription>You will start it from the beginning next time.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep going</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(exitHref)}>Leave</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

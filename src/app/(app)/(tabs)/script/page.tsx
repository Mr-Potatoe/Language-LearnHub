'use client'

import { useRef, useState } from 'react'
import { TileButton } from '@/components/brand/tile-button'
import { PageHeading, PageState } from '@/components/learn/page-state'
import { TargetText } from '@/components/learn/target-text'
import { ItemCard } from '@/components/lesson/steps'
import { TracePad, type TraceHandle, type TraceResult } from '@/components/lesson/trace-pad'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Course, Item } from '@/content'
import { useLearning } from '@/hooks/use-learner'
import { useSpeech } from '@/hooks/use-speech'

function TracePractice({ item, course }: { item: Item; course: Course }) {
  const pad = useRef<TraceHandle>(null)
  const [hasInk, setHasInk] = useState(false)
  const [result, setResult] = useState<TraceResult | null>(null)
  return (
    <div className="space-y-3 text-center">
      <h3 className="font-semibold">Trace it</h3>
      <TracePad
        ref={pad}
        course={course}
        glyph={item.target}
        className="max-w-64"
        onInk={(ink) => {
          setHasInk(ink)
          setResult(null)
        }}
      />
      <p aria-live="polite" className="min-h-6 font-medium">
        {result?.hint}
      </p>
      <TileButton disabled={!hasInk} onClick={() => setResult(pad.current!.check())}>
        Check my tracing
      </TileButton>
    </div>
  )
}

export default function ScriptPage() {
  const { course, error, retry } = useLearning()
  const { speak } = useSpeech(course?.speechLocale)
  const [open, setOpen] = useState<Item | null>(null)
  if (!course) return <PageState error={error} retry={retry} />

  const guide = course.scriptGuide
  if (!guide) return <PageHeading title={`${course.name} uses the Latin alphabet`}>There is no new script to learn.</PageHeading>

  return (
    <>
      <PageHeading title={guide.title}>{guide.description}</PageHeading>
      <div className="space-y-10">
        {guide.sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-4 text-lg font-semibold">{section.title}</h2>
            <ul dir={course.dir} className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 lg:grid-cols-7">
              {section.itemIds.map((id) => {
                const item = course.items[id]
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(item)
                        if (!item.silent) speak(item.target)
                      }}
                      className="flex w-full flex-col items-center rounded-xl border bg-card px-1 pt-2 pb-3 transition-colors hover:border-tile hover:bg-tile-soft"
                    >
                      <TargetText course={course} className="text-4xl sm:text-5xl">
                        {item.target}
                      </TargetText>
                      <span dir="ltr" className="mt-3 text-sm text-muted-foreground">
                        {item.gloss}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent className="max-h-[92dvh] gap-6 overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.gloss}</DialogTitle>
                <DialogDescription className="sr-only">Sound, shapes and tracing for {open.gloss}</DialogDescription>
              </DialogHeader>
              <ItemCard item={open} course={course} speak={speak} />
              {open.traceable && <TracePractice key={open.id} item={open} course={course} />}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

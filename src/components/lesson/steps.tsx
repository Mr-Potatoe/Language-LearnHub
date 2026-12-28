'use client'

import { useEffect, useRef, useState } from 'react'
import { SpeakButton, TargetText } from '@/components/learn/target-text'
import { TileButton } from '@/components/brand/tile-button'
import { TracePad, type TraceHandle } from '@/components/lesson/trace-pad'
import type { Course, Item } from '@/content'
import { shuffle, type Step } from '@/lib/exercises'
import { playSound } from '@/lib/sounds'
import { cn } from '@/lib/utils'

export interface Answer {
  correct: boolean
  /** Items the learner got wrong in this step. */
  missed: string[]
}

export interface StepProps<T extends Step['type']> {
  step: Extract<Step, { type: T }>
  course: Course
  speak: (text: string) => boolean | Promise<boolean>
  /** True once the step is answered and feedback is showing. */
  locked: boolean
  onAnswer: (answer: Answer) => void
  /** Moves on without feedback. */
  onSkip: () => void
}

export function useEnterKey(action: () => void, enabled: boolean) {
  const latest = useRef(action)
  useEffect(() => {
    latest.current = action
  })
  useEffect(() => {
    if (!enabled) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return
      event.preventDefault()
      latest.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}

function StepFrame({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <>
      <div className="flex flex-1 flex-col py-6">
        <h2 className="text-xl font-semibold text-balance sm:text-2xl">{title}</h2>
        <div className="flex flex-1 flex-col justify-center gap-8 py-8">{children}</div>
      </div>
      {footer && (
        <div className="sticky bottom-0 -mx-4 border-t bg-background px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8">
          {footer}
        </div>
      )}
    </>
  )
}

function CheckButton({ label = 'Check', disabled, onClick }: { label?: string; disabled?: boolean; onClick: () => void }) {
  useEnterKey(onClick, !disabled)
  return (
    <TileButton size="lg" className="w-full" disabled={disabled} onClick={onClick}>
      {label}
    </TileButton>
  )
}

/** Sizes text so single letters are large and long phrases still fit a phone. */
const displaySize = (text: string) =>
  text.length <= 3 ? 'text-8xl' : text.length <= 12 ? 'text-6xl' : 'text-4xl sm:text-5xl'

/* ---------- Meet a new item ---------- */

export function ItemCard({
  item,
  course,
  speak,
}: {
  item: Item
  course: Course
  speak: (text: string) => boolean | Promise<boolean>
}) {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card">
      <div className="grid min-h-44 place-items-center bg-tile px-5 py-8 text-center text-tile-ink">
        <TargetText course={course} className={displaySize(item.target)}>
          {item.target}
        </TargetText>
      </div>
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xl font-semibold">{item.gloss}</p>
            {item.translit !== item.gloss && <p className="text-muted-foreground">{item.translit}</p>}
          </div>
          {!item.silent && <SpeakButton course={course} text={item.target} speak={speak} />}
        </div>
        {item.note && <p className="leading-relaxed">{item.note}</p>}
        {item.forms && (
          <dl dir={course.dir} className="grid grid-cols-4 gap-2">
            {item.forms.map((form) => (
              <div key={form.label} className="flex flex-col-reverse rounded-xl bg-muted px-1 py-2 text-center">
                <dt dir="ltr" className="text-xs text-muted-foreground">
                  {form.label}
                </dt>
                <dd>
                  <TargetText course={course} className="text-3xl">
                    {form.text}
                  </TargetText>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {item.example && (
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-muted-foreground">As in</span>
            <TargetText course={course} className="text-3xl">
              {item.example.target}
            </TargetText>
            <span>
              {item.example.translit}, “{item.example.gloss}”
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

const NEW_LABEL = { character: 'Something new to read', word: 'New word', phrase: 'New phrase' }

export function IntroStep({ step, course, speak, onSkip }: StepProps<'intro'>) {
  const { item } = step
  useEffect(() => {
    if (!item.silent) speak(item.target)
  }, [item, speak])
  return (
    <StepFrame title={NEW_LABEL[item.kind]} footer={<CheckButton label="Got it" onClick={onSkip} />}>
      <ItemCard item={item} course={course} speak={speak} />
    </StepFrame>
  )
}

/* ---------- Pick the right answer ---------- */

function choiceTitle({ prompt, item }: Extract<Step, { type: 'choice' }>, course: Course) {
  if (prompt === 'audio') return 'What do you hear?'
  if (prompt === 'gloss') return `Which one is “${item.gloss}”?`
  if (item.traceable && item.set !== 'numerals') return 'Which letter is this?'
  return item.kind === 'character' ? 'How do you read this?' : `What does this ${course.name} mean?`
}

export function ChoiceStep({ step, course, speak, locked, onAnswer }: StepProps<'choice'>) {
  const { item, options, prompt } = step
  const [picked, setPicked] = useState<string | null>(null)

  useEffect(() => {
    if (prompt === 'audio') speak(item.target)
  }, [prompt, item, speak])

  useEffect(() => {
    if (locked) return
    const onKey = (event: KeyboardEvent) => {
      const option = options[Number(event.key) - 1]
      if (option) setPicked(option.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [locked, options])

  const check = () => onAnswer({ correct: picked === item.id, missed: picked === item.id ? [] : [item.id] })

  return (
    <StepFrame
      title={choiceTitle(step, course)}
      footer={!locked && <CheckButton disabled={!picked} onClick={check} />}
    >
      {prompt === 'target' && (
        <div className="flex flex-col items-center gap-4 text-center">
          <TargetText course={course} className={displaySize(item.target)}>
            {item.target}
          </TargetText>
          {!item.silent && item.kind !== 'character' && <SpeakButton course={course} text={item.target} speak={speak} />}
        </div>
      )}
      {prompt === 'audio' && (
        <SpeakButton course={course} text={item.target} speak={speak} size="lg" className="mx-auto min-h-20 px-10">
          Play again
        </SpeakButton>
      )}
      <div role="group" aria-label="Answers" className={cn('grid gap-3', prompt !== 'target' || item.kind === 'character' ? 'grid-cols-2' : 'sm:grid-cols-2')}>
        {options.map((option, i) => {
          const isPicked = picked === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isPicked}
              disabled={locked}
              onClick={() => setPicked(option.id)}
              data-tile={locked && isPicked && option.id !== item.id ? 'pomegranate' : undefined}
              className={cn(
                'relative flex min-h-16 flex-col items-center justify-center rounded-xl border-2 border-input bg-card px-4 py-3 text-center transition-colors',
                !locked && 'hover:bg-muted',
                (isPicked || (locked && option.id === item.id)) && 'border-tile bg-tile-soft hover:bg-tile-soft'
              )}
            >
              <span aria-hidden className="absolute top-2 left-3 hidden text-xs text-muted-foreground pointer-fine:block">
                {i + 1}
              </span>
              {prompt === 'target' ? (
                <>
                  <span className="font-semibold">{option.gloss}</span>
                  {option.kind === 'character' && option.translit !== option.gloss && (
                    <span className="text-sm text-muted-foreground">{option.translit}</span>
                  )}
                </>
              ) : (
                <TargetText course={course} className={option.kind === 'character' ? 'text-5xl' : 'text-2xl sm:text-3xl'}>
                  {option.target}
                </TargetText>
              )}
            </button>
          )
        })}
      </div>
    </StepFrame>
  )
}

/* ---------- Match pairs ---------- */

export function MatchStep({ step, course, speak, locked, onAnswer }: StepProps<'match'>) {
  const [columns] = useState(() => ({ target: shuffle(step.items), gloss: shuffle(step.items) }))
  const [picked, setPicked] = useState<{ side: 'target' | 'gloss'; id: string } | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const missed = useRef(new Set<string>())

  const pick = (side: 'target' | 'gloss', item: Item) => {
    setWrong([])
    if (side === 'target' && !item.silent) speak(item.target)
    if (!picked || picked.side === side) {
      setPicked(picked?.side === side && picked.id === item.id ? null : { side, id: item.id })
      return
    }
    setPicked(null)
    if (picked.id !== item.id) {
      missed.current.add(side === 'target' ? item.id : picked.id)
      setWrong([`${picked.side}-${picked.id}`, `${side}-${item.id}`])
      playSound('wrong')
      return
    }
    const next = [...matched, item.id]
    setMatched(next)
    if (next.length === step.items.length) onAnswer({ correct: true, missed: [...missed.current] })
  }

  return (
    <StepFrame title="Match the pairs">
      <div className="grid grid-cols-2 gap-3">
        {(['target', 'gloss'] as const).map((side) => (
          <div key={side} className="grid auto-rows-fr gap-3">
            {columns[side].map((item) => {
              const isMatched = matched.includes(item.id)
              const isPicked = picked?.side === side && picked.id === item.id
              const isWrong = wrong.includes(`${side}-${item.id}`)
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isPicked}
                  disabled={isMatched || locked}
                  onClick={() => pick(side, item)}
                  data-tile={isWrong ? 'pomegranate' : undefined}
                  className={cn(
                    'min-h-16 rounded-xl border-2 border-input bg-card px-2 py-2 text-center transition-all hover:bg-muted',
                    (isPicked || isWrong) && 'border-tile bg-tile-soft hover:bg-tile-soft',
                    isWrong && 'animate-shake',
                    isMatched && 'border-transparent bg-tile-soft opacity-60 hover:bg-tile-soft'
                  )}
                >
                  {side === 'target' ? (
                    <TargetText course={course} className={item.kind === 'character' ? 'text-4xl' : 'text-2xl'}>
                      {item.target}
                    </TargetText>
                  ) : (
                    <span className="text-sm font-semibold sm:text-base">{item.gloss}</span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </StepFrame>
  )
}

/* ---------- Put tiles in order: words into a phrase, or letters into a word ---------- */

export function TilesStep({ step, course, locked, onAnswer }: StepProps<'build' | 'spell'>) {
  const { item, tiles, answer, type } = step
  const [placed, setPlaced] = useState<string[]>([])
  const placedTiles = placed.map((key) => tiles.find((t) => t.key === key)!)
  const spelling = type === 'spell'

  const check = () => {
    const correct = placedTiles.length === answer.length && placedTiles.every((t, i) => t.text === answer[i])
    onAnswer({ correct, missed: correct ? [] : [item.id] })
  }

  return (
    <StepFrame
      title={spelling ? `Spell “${item.gloss}”` : `Write “${item.gloss}”`}
      footer={!locked && <CheckButton disabled={placed.length === 0} onClick={check} />}
    >
      {item.translit && <p className="-mt-6 text-center text-lg text-muted-foreground">{item.translit}</p>}

      <div
        dir={course.dir}
        aria-live="polite"
        className={cn(
          'flex min-h-28 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-input p-4',
          spelling && 'justify-center'
        )}
      >
        {placed.length === 0 && (
          <span dir="ltr" className="w-full text-center text-muted-foreground">
            {spelling ? 'Tap the letters in order' : 'Tap the words in order'}
          </span>
        )}
        {spelling ? (
          placed.length > 0 && (
            <TargetText course={course} className="text-6xl">
              {placedTiles.map((t) => t.text).join('')}
            </TargetText>
          )
        ) : (
          placedTiles.map((tile) => (
            <button
              key={tile.key}
              type="button"
              disabled={locked}
              onClick={() => setPlaced(placed.filter((key) => key !== tile.key))}
              className="glaze min-h-14 rounded-xl bg-tile px-4 py-1 text-tile-ink"
            >
              <TargetText course={course} className="text-2xl">
                {tile.text}
              </TargetText>
            </button>
          ))
        )}
      </div>

      <div dir={course.dir} className="flex flex-wrap justify-center gap-2">
        {tiles.map((tile) => (
          <button
            key={tile.key}
            type="button"
            disabled={locked || placed.includes(tile.key)}
            onClick={() => setPlaced([...placed, tile.key])}
            className="min-h-14 min-w-14 rounded-xl border-2 border-input bg-card px-4 py-1 transition-colors hover:bg-muted disabled:opacity-30"
          >
            <TargetText course={course} className="text-2xl">
              {tile.text}
            </TargetText>
          </button>
        ))}
      </div>

      {spelling && !locked && (
        <TileButton
          variant="quiet"
          className="mx-auto"
          disabled={placed.length === 0}
          onClick={() => setPlaced(placed.slice(0, -1))}
        >
          Undo last letter
        </TileButton>
      )}
    </StepFrame>
  )
}

/* ---------- Trace a character ---------- */

export function TraceStep({ step, course, locked, onAnswer, onSkip }: StepProps<'trace'>) {
  const pad = useRef<TraceHandle>(null)
  const [hasInk, setHasInk] = useState(false)
  const [hint, setHint] = useState('')

  const check = () => {
    const result = pad.current!.check()
    if (result.ok) onAnswer({ correct: true, missed: [] })
    else setHint(result.hint)
  }

  return (
    <StepFrame
      title={`Trace ${step.item.gloss}`}
      footer={
        !locked && (
          <div className="flex gap-3">
            <TileButton variant="outline" size="lg" onClick={onSkip}>
              Skip
            </TileButton>
            <CheckButton disabled={!hasInk} onClick={check} />
          </div>
        )
      }
    >
      <div>
        <TracePad
          ref={pad}
          course={course}
          glyph={step.item.target}
          disabled={locked}
          onInk={(ink) => {
            setHasInk(ink)
            setHint('')
          }}
        />
        <p aria-live="polite" className="mt-4 min-h-6 text-center font-medium">
          {hint}
        </p>
      </div>
    </StepFrame>
  )
}

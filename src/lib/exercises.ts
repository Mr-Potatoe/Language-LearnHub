import type { Course, Item, Lesson } from '@/content'

export interface Tile {
  key: string
  text: string
}

export type Step =
  | { type: 'intro'; id: string; item: Item }
  /** `prompt` is what the learner is given; the options show the other side. */
  | { type: 'choice'; id: string; item: Item; prompt: 'target' | 'gloss' | 'audio'; options: Item[] }
  | { type: 'match'; id: string; items: Item[] }
  /** Put word tiles in order to make a phrase. */
  | { type: 'build'; id: string; item: Item; tiles: Tile[]; answer: string[] }
  /** Put letter tiles in order to make a word. */
  | { type: 'spell'; id: string; item: Item; tiles: Tile[]; answer: string[] }
  | { type: 'trace'; id: string; item: Item }

interface Options {
  /** False when the device has no voice for this language. */
  canListen: boolean
  /** Tracing is not scored, so practice leaves it out. */
  canTrace?: boolean
}

const OPTION_COUNT = 4
const MATCH_COUNT = 5
const PRODUCTION_COUNT = 5

export function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const toTiles = (texts: string[]): Tile[] => shuffle(texts.map((text, i) => ({ key: `${i}-${text}`, text })))

/** Wrong answers come from the lesson first, then the same set, then anything of the same kind. */
function pickOptions(course: Course, item: Item, nearby: Item[]): Item[] {
  const all = Object.values(course.items)
  const pools = [
    nearby.filter((i) => i.kind === item.kind),
    all.filter((i) => i.set === item.set),
    all.filter((i) => i.kind === item.kind),
  ]
  const picked = [item]
  for (const candidate of pools.flatMap((pool) => shuffle(pool))) {
    if (picked.length === OPTION_COUNT) break
    const clashes = picked.some(
      (p) => p.id === candidate.id || p.gloss === candidate.gloss || course.plain(p.target) === course.plain(candidate.target)
    )
    // Vowel marks differ only by the marks that `plain` removes, so compare those exactly.
    const sameSetMarks = item.set === candidate.set && item.kind === 'character' && candidate.id !== item.id
    if (!clashes || (sameSetMarks && !picked.some((p) => p.id === candidate.id))) picked.push(candidate)
  }
  return shuffle(picked)
}

function choice(course: Course, item: Item, nearby: Item[], prompt: 'target' | 'gloss' | 'audio'): Step {
  return { type: 'choice', id: `choice-${prompt}-${item.id}`, item, prompt, options: pickOptions(course, item, nearby) }
}

const words = (text: string) => text.replace(/[؟?¿!¡.,،۔।]/g, '').split(/\s+/).filter(Boolean)

function buildPhrase(course: Course, item: Item): Step | null {
  const answer = words(item.target)
  if (answer.length < 2) return null
  const used = new Set(answer.map(course.plain))
  const extras: string[] = []
  const others = shuffle(Object.values(course.items).filter((i) => i.kind === 'phrase' && i.id !== item.id))
  for (const word of others.flatMap((i) => words(i.target))) {
    if (extras.length === 2) break
    if (used.has(course.plain(word))) continue
    used.add(course.plain(word))
    extras.push(word)
  }
  return { type: 'build', id: `build-${item.id}`, item, answer, tiles: toTiles([...answer, ...extras]) }
}

/** Splits a word into the units a reader sees, so Hindi vowel signs stay with their consonant. */
function letters(course: Course, text: string): string[] {
  const segmenter = new Intl.Segmenter(course.code, { granularity: 'grapheme' })
  return Array.from(segmenter.segment(course.plain(text)), (s) => s.segment)
}

function spellWord(course: Course, item: Item): Step | null {
  const answer = letters(course, item.target)
  if (answer.length < 2 || answer.length > 8 || answer.includes(' ')) return null
  const alphabet = new Set(
    Object.values(course.items)
      .filter((i) => i.kind === 'word')
      .flatMap((i) => letters(course, i.target))
      .filter((c) => c !== ' ' && !answer.includes(c))
  )
  const extras = shuffle([...alphabet]).slice(0, 2)
  return { type: 'spell', id: `spell-${item.id}`, item, answer, tiles: toTiles([...answer, ...extras]) }
}

/** A harder exercise, where the learner recalls the item instead of recognising it. */
function produce(course: Course, item: Item, nearby: Item[], index: number, { canListen, canTrace = true }: Options): Step {
  const audible = canListen && !item.silent
  if (item.kind === 'character') {
    if (canTrace && item.traceable && index % 2 === 0) return { type: 'trace', id: `trace-${item.id}`, item }
    return choice(course, item, nearby, audible ? 'audio' : 'gloss')
  }
  if (audible && index % 3 === 2) return choice(course, item, nearby, 'audio')
  const built = item.kind === 'phrase' ? buildPhrase(course, item) : spellWord(course, item)
  return built ?? choice(course, item, nearby, 'gloss')
}

/** Practice can mix a word and a numeral with the same meaning, so keep one of each. */
function matchStep(items: Item[]): Step {
  const distinct = [...new Map(shuffle(items).map((i) => [i.gloss, i])).values()]
  return { type: 'match', id: 'match', items: distinct.slice(0, MATCH_COUNT) }
}

/** Meet a few items, recognise them, match them all, then produce them. */
export function buildLessonSteps(course: Course, lesson: Lesson, options: Options): Step[] {
  const items = lesson.itemIds.map((id) => course.items[id])
  const steps: Step[] = []
  const groupSize = items.length === 4 ? 2 : 3
  for (let i = 0; i < items.length; i += groupSize) {
    const group = items.slice(i, i + groupSize)
    steps.push(...group.map((item): Step => ({ type: 'intro', id: `intro-${item.id}`, item })))
    steps.push(...shuffle(group).map((item) => choice(course, item, items, 'target')))
  }
  if (items.length >= 3) steps.push(matchStep(items))
  steps.push(...shuffle(items).slice(0, PRODUCTION_COUNT).map((item, i) => produce(course, item, items, i, options)))
  return steps
}

/** Practice covers every item once, with a matching round when there are enough. */
export function buildPracticeSteps(course: Course, itemIds: string[], options: Options): Step[] {
  const items = itemIds.map((id) => course.items[id]).filter(Boolean)
  const steps = shuffle(items).map((item, i) =>
    i % 2 === 0 ? choice(course, item, items, 'target') : produce(course, item, items, i, { ...options, canTrace: false })
  )
  if (items.length >= 4) steps.push(matchStep(items))
  return steps
}

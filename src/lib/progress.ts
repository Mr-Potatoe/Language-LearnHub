/** Rules for progress, shared by the server and the browser. No I/O here. */
import type { Course, Lesson, Unit } from '@/content'

/** Query key for the learner's Snapshot. */
export const learnerKey = ['learner']

export interface LessonRecord {
  completions: number
  bestAccuracy: number
}

export interface Snapshot {
  user: { id: number; name: string; email: string; activeLanguage: string; dailyGoal: number }
  stats: {
    totalXp: number
    todayXp: number
    streak: number
    longestStreak: number
    lessonsDone: number
    perfectLessons: number
    itemsLearned: number
    dueCount: number
  }
  /** The last seven days, oldest first. */
  week: { date: string; xp: number }[]
  /** Completed lessons in the active language. */
  lessons: Record<string, LessonRecord>
}

export interface ItemResult {
  itemId: string
  correct: boolean
}

export interface SessionOutcome {
  xpEarned: number
  accuracy: number
  snapshot: Snapshot
}

export const DAILY_GOALS = [
  { xp: 10, label: 'Relaxed', detail: 'About one lesson a day' },
  { xp: 20, label: 'Steady', detail: 'About two lessons a day' },
  { xp: 40, label: 'Focused', detail: 'About three or four lessons a day' },
] as const

export function xpForLesson(accuracy: number, isRepeat: boolean): number {
  if (isRepeat) return 5
  return accuracy === 100 ? 15 : 10
}

export function xpForPractice(results: ItemResult[]): number {
  return Math.min(10, results.filter((r) => r.correct).length)
}

/** Hours until an item is due again, by how many times in a row it was remembered. */
export const REVIEW_HOURS = [0, 20, 48, 96, 192, 384, 768]

/** A miss starts the item over. Early practice never pushes an item further away. */
export function nextBox(current: { box: number; isDue: boolean } | undefined, correct: boolean): number {
  if (!correct) return 0
  if (!current) return 1
  return current.isDue ? Math.min(current.box + 1, REVIEW_HOURS.length - 1) : current.box
}

/* ---------- Dates, as YYYY-MM-DD strings ---------- */

export function localDate(timezone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function weekStart(date: string): string {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  return addDays(date, -((weekday + 6) % 7))
}

/** A streak survives until the end of the day after the last activity. */
export function computeStreaks(dates: string[], today: string): { streak: number; longestStreak: number } {
  const active = new Set(dates)
  let streak = 0
  let day = active.has(today) ? today : addDays(today, -1)
  while (active.has(day)) {
    streak++
    day = addDays(day, -1)
  }

  let longestStreak = 0
  for (const date of active) {
    if (active.has(addDays(date, -1))) continue
    let length = 1
    while (active.has(addDays(date, length))) length++
    longestStreak = Math.max(longestStreak, length)
  }
  return { streak, longestStreak }
}

/* ---------- Course path ---------- */

export function findLesson(course: Course, lessonId: string): { unit: Unit; lesson: Lesson; index: number } | null {
  for (const unit of course.units) {
    const index = unit.lessons.findIndex((l) => l.id === lessonId)
    if (index >= 0) return { unit, lesson: unit.lessons[index], index }
  }
  return null
}

/** Lessons open in order within a unit. Every unit's first lesson is open, so nobody is held back. */
export function isLessonOpen(unit: Unit, index: number, done: Record<string, unknown>): boolean {
  return index === 0 || unit.lessons[index].id in done || unit.lessons[index - 1].id in done
}

export function nextLesson(course: Course, done: Record<string, unknown>): Lesson | null {
  return course.units.flatMap((u) => u.lessons).find((l) => !(l.id in done)) ?? null
}

/* ---------- Achievements ---------- */

export function achievements({ stats }: Snapshot) {
  return [
    { id: 'first', title: 'First step', detail: 'Finish a lesson', value: stats.lessonsDone, target: 1 },
    { id: 'streak-3', title: 'Three in a row', detail: 'Learn three days running', value: stats.longestStreak, target: 3 },
    { id: 'streak-7', title: 'Full week', detail: 'Learn seven days running', value: stats.longestStreak, target: 7 },
    { id: 'perfect', title: 'Clean sheet', detail: 'Finish five lessons with no mistakes', value: stats.perfectLessons, target: 5 },
    { id: 'items-50', title: 'Collector', detail: 'Learn 50 letters, words and phrases', value: stats.itemsLearned, target: 50 },
    { id: 'xp-500', title: 'Well travelled', detail: 'Earn 500 XP', value: stats.totalXp, target: 500 },
  ].map((a) => ({ ...a, value: Math.min(a.value, a.target), earned: a.value >= a.target }))
}

import 'server-only'
import type { PoolConnection, RowDataPacket } from 'mysql2/promise'
import { loadCourse } from '@/content'
import { ApiError } from './api-route'
import type { SessionUser } from './auth'
import { query, queryOne, transaction } from './db'
import {
  addDays,
  computeStreaks,
  findLesson,
  isLessonOpen,
  localDate,
  nextBox,
  REVIEW_HOURS,
  weekStart,
  xpForLesson,
  xpForPractice,
  type ItemResult,
  type SessionOutcome,
  type Snapshot,
} from './progress'

const PRACTICE_SIZE = 10

/** Everything the app shell needs about the learner, in one round trip. */
export async function getSnapshot(user: SessionUser): Promise<Snapshot> {
  const [days, lessons, totals, memory] = await Promise.all([
    query<{ date: string; xp: number }>(
      `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS date, CAST(SUM(xp) AS SIGNED) AS xp
       FROM daily_activity WHERE user_id = ? GROUP BY activity_date`,
      [user.id]
    ),
    query<{ id: string; completions: number; bestAccuracy: number }>(
      `SELECT lesson_id AS id, completions, best_accuracy AS bestAccuracy
       FROM lesson_progress WHERE user_id = ? AND language_code = ?`,
      [user.id, user.activeLanguage]
    ),
    queryOne<{ done: number; perfect: number }>(
      `SELECT COUNT(*) AS done, COUNT(CASE WHEN best_accuracy = 100 THEN 1 END) AS perfect
       FROM lesson_progress WHERE user_id = ?`,
      [user.id]
    ),
    queryOne<{ learned: number; due: number }>(
      `SELECT COUNT(*) AS learned,
              COUNT(CASE WHEN language_code = ? AND due_at <= UTC_TIMESTAMP() THEN 1 END) AS due
       FROM item_memory WHERE user_id = ?`,
      [user.activeLanguage, user.id]
    ),
  ])

  const today = localDate(user.timezone)
  const xpByDate = new Map(days.map((d) => [d.date, d.xp]))
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      activeLanguage: user.activeLanguage,
      dailyGoal: user.dailyGoal,
    },
    stats: {
      totalXp: days.reduce((sum, d) => sum + d.xp, 0),
      todayXp: xpByDate.get(today) ?? 0,
      ...computeStreaks([...xpByDate.keys()], today),
      lessonsDone: totals?.done ?? 0,
      perfectLessons: totals?.perfect ?? 0,
      itemsLearned: memory?.learned ?? 0,
      dueCount: memory?.due ?? 0,
    },
    week: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i - 6)
      return { date, xp: xpByDate.get(date) ?? 0 }
    }),
    lessons: Object.fromEntries(lessons.map(({ id, ...record }) => [id, record])),
  }
}

async function saveMemory(conn: PoolConnection, user: SessionUser, results: ItemResult[]) {
  const [rows] = await conn.query<RowDataPacket[]>(
    `SELECT item_id, box, due_at <= UTC_TIMESTAMP() AS is_due FROM item_memory
     WHERE user_id = ? AND language_code = ? AND item_id IN (?) FOR UPDATE`,
    [user.id, user.activeLanguage, results.map((r) => r.itemId)]
  )
  const known = new Map(rows.map((r) => [r.item_id as string, { box: r.box as number, isDue: Boolean(r.is_due) }]))

  for (const { itemId, correct } of results) {
    const current = known.get(itemId)
    const box = nextBox(current, correct)
    // Remembering an item before it is due leaves its schedule alone.
    const keepDue = Boolean(current && correct && !current.isDue)
    await conn.execute(
      `INSERT INTO item_memory (user_id, language_code, item_id, box, due_at, correct_count, wrong_count)
       VALUES (?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? HOUR), ?, ?)
       ON DUPLICATE KEY UPDATE box = VALUES(box),
         due_at = ${keepDue ? 'due_at' : 'VALUES(due_at)'},
         correct_count = correct_count + VALUES(correct_count),
         wrong_count = wrong_count + VALUES(wrong_count)`,
      [user.id, user.activeLanguage, itemId, box, REVIEW_HOURS[box], correct ? 1 : 0, correct ? 0 : 1]
    )
  }
}

async function saveActivity(conn: PoolConnection, user: SessionUser, xp: number, lessons: number) {
  await conn.execute(
    `INSERT INTO daily_activity (user_id, language_code, activity_date, xp, lessons) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE xp = xp + VALUES(xp), lessons = lessons + VALUES(lessons)`,
    [user.id, user.activeLanguage, localDate(user.timezone), xp, lessons]
  )
}

const accuracyOf = (results: ItemResult[]) =>
  Math.round((results.filter((r) => r.correct).length / results.length) * 100)

export async function completeLesson(user: SessionUser, lessonId: string, results: ItemResult[]): Promise<SessionOutcome> {
  const course = await loadCourse(user.activeLanguage)
  const found = findLesson(course, lessonId)
  if (!found) throw new ApiError(404, 'That lesson does not exist.')

  const answered = new Set(results.map((r) => r.itemId))
  const matches =
    answered.size === results.length &&
    results.length === found.lesson.itemIds.length &&
    found.lesson.itemIds.every((id) => answered.has(id))
  if (!matches) throw new ApiError(400, 'Those results do not match the lesson.')

  const accuracy = accuracyOf(results)
  const xpEarned = await transaction(async (conn) => {
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND language_code = ? FOR UPDATE',
      [user.id, user.activeLanguage]
    )
    const done = Object.fromEntries(rows.map((r) => [r.lesson_id as string, true]))
    if (!isLessonOpen(found.unit, found.index, done)) throw new ApiError(403, 'Finish the lesson before this one first.')

    const xp = xpForLesson(accuracy, lessonId in done)
    await conn.execute(
      `INSERT INTO lesson_progress
         (user_id, language_code, lesson_id, completions, best_accuracy, first_completed_at, last_completed_at)
       VALUES (?, ?, ?, 1, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE completions = completions + 1,
         best_accuracy = GREATEST(best_accuracy, VALUES(best_accuracy)),
         last_completed_at = VALUES(last_completed_at)`,
      [user.id, user.activeLanguage, lessonId, accuracy]
    )
    await saveMemory(conn, user, results)
    await saveActivity(conn, user, xp, 1)
    return xp
  })

  return { xpEarned, accuracy, snapshot: await getSnapshot(user) }
}

/** Due items first, then the ones the learner is least sure of. */
export async function getPracticeItems(user: SessionUser): Promise<string[]> {
  const course = await loadCourse(user.activeLanguage)
  const rows = await query<{ id: string }>(
    `SELECT item_id AS id FROM item_memory WHERE user_id = ? AND language_code = ?
     ORDER BY due_at <= UTC_TIMESTAMP() DESC, box ASC, due_at ASC LIMIT 100`,
    [user.id, user.activeLanguage]
  )
  return rows.map((r) => r.id).filter((id) => id in course.items).slice(0, PRACTICE_SIZE)
}

export async function completePractice(user: SessionUser, results: ItemResult[]): Promise<SessionOutcome> {
  const ids = [...new Set(results.map((r) => r.itemId))]
  const known = await query<{ id: string }>(
    'SELECT item_id AS id FROM item_memory WHERE user_id = ? AND language_code = ? AND item_id IN (?)',
    [user.id, user.activeLanguage, ids]
  )
  if (ids.length !== results.length || known.length !== ids.length) {
    throw new ApiError(400, 'Those results do not match your practice items.')
  }

  const xpEarned = xpForPractice(results)
  await transaction(async (conn) => {
    await saveMemory(conn, user, results)
    if (xpEarned > 0) await saveActivity(conn, user, xpEarned, 0)
  })
  return { xpEarned, accuracy: accuracyOf(results), snapshot: await getSnapshot(user) }
}

export interface Leaderboard {
  rows: { rank: number; name: string; xp: number; isMe: boolean }[]
  me: { rank: number; xp: number } | null
}

export async function getLeaderboard(user: SessionUser): Promise<Leaderboard> {
  const all = await query<{ id: number; name: string; xp: number }>(
    `SELECT u.id, u.name, CAST(SUM(a.xp) AS SIGNED) AS xp
     FROM daily_activity a JOIN users u ON u.id = a.user_id
     WHERE a.activity_date >= ? GROUP BY u.id, u.name ORDER BY xp DESC, u.id ASC LIMIT 1000`,
    [weekStart(localDate(user.timezone))]
  )
  const ranked = all.map((r) => ({
    rank: all.findIndex((other) => other.xp === r.xp) + 1,
    name: r.name,
    xp: r.xp,
    isMe: r.id === user.id,
  }))
  const me = ranked.find((r) => r.isMe)
  return { rows: ranked.slice(0, 25), me: me ? { rank: me.rank, xp: me.xp } : null }
}

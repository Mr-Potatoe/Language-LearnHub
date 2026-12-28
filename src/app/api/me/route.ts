import { z } from 'zod'
import { isAvailable } from '@/content'
import { userRoute } from '@/lib/api-route'
import { execute } from '@/lib/db'
import { getSnapshot } from '@/lib/learning'
import { DAILY_GOALS } from '@/lib/progress'

export const GET = userRoute((_req, user) => getSnapshot(user))

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(60, 'Use 60 characters or fewer for your name.').optional(),
  dailyGoal: z
    .number()
    .refine((xp) => DAILY_GOALS.some((g) => g.xp === xp), 'Choose one of the daily goals.')
    .optional(),
  activeLanguage: z.string().refine(isAvailable, 'That language is not available yet.').optional(),
})

export const PATCH = userRoute(async (req, user) => {
  const updated = { ...user, ...schema.parse(await req.json()) }
  await execute('UPDATE users SET name = ?, daily_goal = ?, active_language = ? WHERE id = ?', [
    updated.name,
    updated.dailyGoal,
    updated.activeLanguage,
    user.id,
  ])
  return getSnapshot(updated)
})

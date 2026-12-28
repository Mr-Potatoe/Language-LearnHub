import { z } from 'zod'
import { userRoute } from '@/lib/api-route'
import { completeLesson } from '@/lib/learning'

const schema = z.object({
  lessonId: z.string().max(80),
  results: z.array(z.object({ itemId: z.string().max(80), correct: z.boolean() })).min(1).max(50),
})

export const POST = userRoute(async (req, user) => {
  const { lessonId, results } = schema.parse(await req.json())
  return completeLesson(user, lessonId, results)
})

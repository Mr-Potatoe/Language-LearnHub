import { z } from 'zod'
import { userRoute } from '@/lib/api-route'
import { completePractice, getPracticeItems } from '@/lib/learning'

export const GET = userRoute(async (_req, user) => ({ itemIds: await getPracticeItems(user) }))

const schema = z.object({
  results: z.array(z.object({ itemId: z.string().max(80), correct: z.boolean() })).min(1).max(50),
})

export const POST = userRoute(async (req, user) => completePractice(user, schema.parse(await req.json()).results))

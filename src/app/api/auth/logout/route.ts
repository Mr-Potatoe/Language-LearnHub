import { route } from '@/lib/api-route'
import { destroySession } from '@/lib/auth'

export const POST = route(async () => {
  await destroySession()
  return { ok: true }
})

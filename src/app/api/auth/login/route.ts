import { z } from 'zod'
import { ApiError, limitAttempts, route } from '@/lib/api-route'
import { createSession, verifyPassword } from '@/lib/auth'
import { queryOne } from '@/lib/db'

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email address.').max(190).toLowerCase(),
  password: z.string().min(1, 'Enter your password.').max(200),
})

export const POST = route(async (req) => {
  const { email, password } = schema.parse(await req.json())
  limitAttempts(`login:${email}`, 10)

  const user = await queryOne<{ id: number; password_hash: string }>(
    'SELECT id, password_hash FROM users WHERE email = ?',
    [email]
  )
  const valid = await verifyPassword(password, user?.password_hash ?? null)
  if (!user || !valid) throw new ApiError(401, 'That email and password do not match.')

  await createSession(user.id)
  return { ok: true }
})

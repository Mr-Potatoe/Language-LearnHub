import { z } from 'zod'
import { ApiError, limitAttempts, route } from '@/lib/api-route'
import { createSession, hashPassword } from '@/lib/auth'
import { execute } from '@/lib/db'

function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(60, 'Use 60 characters or fewer for your name.'),
  email: z.email('Enter a valid email address.').max(190, 'That email address is too long.').toLowerCase(),
  password: z.string().min(8, 'Use at least 8 characters for your password.').max(200, 'That password is too long.'),
  timezone: z.string().max(64).refine(isTimezone).catch('UTC'),
})

export const POST = route(async (req) => {
  const { name, email, password, timezone } = schema.parse(await req.json())
  limitAttempts(`register:${req.headers.get('x-forwarded-for') ?? 'local'}`, 20)

  const passwordHash = await hashPassword(password)
  let userId: number
  try {
    const result = await execute('INSERT INTO users (name, email, password_hash, timezone) VALUES (?, ?, ?, ?)', [
      name,
      email,
      passwordHash,
      timezone,
    ])
    userId = result.insertId
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'An account with this email already exists. Sign in instead.')
    }
    throw error
  }
  await createSession(userId)
  return { ok: true }
})

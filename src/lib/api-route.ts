import 'server-only'
import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { getCurrentUser, type SessionUser } from './auth'

/** An error whose message is safe to show to the user. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

const DB_DOWN = new Set(['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE'])

/** Runs a handler and turns whatever it returns or throws into a JSON response. */
export function route(handler: (req: Request) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      return NextResponse.json(await handler(req))
    } catch (error) {
      if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status })
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.issues[0]?.message ?? 'Check the form and try again.' }, { status: 400 })
      }
      if (error instanceof SyntaxError) return NextResponse.json({ error: 'The request was not valid.' }, { status: 400 })
      console.error(error)
      const code = (error as { code?: string } | null)?.code
      return code && DB_DOWN.has(code)
        ? NextResponse.json({ error: 'The database is not available. Try again in a moment.' }, { status: 503 })
        : NextResponse.json({ error: 'Something went wrong on our side. Try again.' }, { status: 500 })
    }
  }
}

export function userRoute(handler: (req: Request, user: SessionUser) => Promise<unknown>) {
  return route(async (req) => {
    const user = await getCurrentUser()
    if (!user) throw new ApiError(401, 'Sign in to continue.')
    return handler(req, user)
  })
}

const WINDOW_MS = 15 * 60 * 1000
const attempts = new Map<string, { count: number; resetAt: number }>()

/** Small per-process limiter. Behind several servers, move this to a shared store. */
export function limitAttempts(key: string, max: number) {
  const now = Date.now()
  if (attempts.size > 5000) for (const [k, v] of attempts) if (v.resetAt < now) attempts.delete(k)
  const entry = attempts.get(key)
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
  } else if (++entry.count > max) {
    throw new ApiError(429, 'Too many attempts. Wait 15 minutes and try again.')
  }
}

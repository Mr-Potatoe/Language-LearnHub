import 'server-only'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { execute, queryOne } from './db'

export const SESSION_COOKIE = 'learnhub_session'
const SESSION_DAYS = 30
const KEY_LENGTH = 64

export interface SessionUser {
  id: number
  name: string
  email: string
  activeLanguage: string
  dailyGoal: number
  timezone: string
}

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`
}

/** Pass null when the account does not exist, so both cases take the same time. */
export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const [, salt, key] = (stored ?? '').split('$')
  const expected = key ? Buffer.from(key, 'base64') : Buffer.alloc(KEY_LENGTH)
  const actual = await deriveKey(password, salt ? Buffer.from(salt, 'base64') : Buffer.alloc(16))
  return stored !== null && expected.length === actual.length && timingSafeEqual(actual, expected)
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString('base64url')
  await execute('DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()')
  await execute(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ${SESSION_DAYS} DAY))`,
    [hashToken(token), userId]
  )
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  })
}

export async function destroySession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  jar.delete(SESSION_COOKIE)
  if (token) await execute('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)])
}

/** The signed-in user, or null. Cached for the length of one request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  return queryOne<SessionUser>(
    `SELECT u.id, u.name, u.email, u.active_language AS activeLanguage, u.daily_goal AS dailyGoal, u.timezone
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [hashToken(token)]
  )
})

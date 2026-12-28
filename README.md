# Language LearnHub

An interactive language learning app. It teaches Arabic, Urdu and Hindi today and is built so other languages can be added as content, without changing the interface.

**Stack:** Next.js 15 (App Router), TanStack Query v5, raw `mysql2/promise`, Tailwind CSS v4, shadcn/Radix and MUI.

## What it does

- **Lessons:** new-item cards, multiple choice, listening, matching, spelling, sentence building and letter tracing. Missed questions come back until they are right.
- **Practice:** spaced repetition brings items back at growing intervals, and sooner after a mistake.
- **Alphabet guide:** every letter with its sound, its joined shapes and a tracing pad.
- **Accounts:** email and password, with XP, streaks, daily goals, achievements and a weekly ranking.
- **Any screen:** tab bar on phones, sidebar on desktop, light and dark themes, installable as an app.

## Quick Start

```bash
npm install
cp .env.example .env.local   # then edit DATABASE_URL
npm run db:setup             # creates the database and tables, safe to re-run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Purpose |
| --- | --- |
| `npm run db:setup` | Create the database and tables |
| `npm run db:test` | Check the database connection |
| `npm run content:check` | Validate every course and its generated exercises |
| `npm run build` | Production build |

## Add a Language

1. Create `src/content/<code>/index.ts` that exports a `Course`. Use `src/content/ar/index.ts` (right to left) or `src/content/hi/index.ts` (left to right) as the example, `src/content/types.ts` for the fields and `src/content/helpers.ts` for shortcuts.
2. Add one line to `loaders` in `src/content/index.ts` (and an entry in `catalog` if the language is not listed yet).
3. If the script needs its own font, add it in `src/app/layout.tsx` and a `.font-target:lang(<code>)` rule in `src/app/globals.css`.
4. Run `npm run content:check`.

Exercises are generated from the items in each lesson. Progress is stored per language, so there is no database migration. Leave out `scriptGuide` for languages that use the Latin alphabet, and the alphabet tab disappears.

Lesson and item ids are saved with users' progress, so do not rename them after launch.

## Listening and Audio

If the device has a voice for the language, the app uses it. Otherwise the speaker asks the server, which reads the text with a neural voice, so listening works even when the computer only has English voices. The server needs to reach the speech service; if that fails, the speaker says so and the rest of the lesson still works.

---

## Working with the Database

### 1. Executing Raw SELECT Queries

```typescript
// src/app/api/users/route.ts
import { NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

interface User {
  id: number
  name: string
  email: string
  created_at: string
}

export async function GET() {
  // Query multiple rows
  const users = await query<User>(
    'SELECT id, name, email, created_at FROM users WHERE status = ? LIMIT ?',
    ['active', 20]
  )

  // Query single row
  const user = await queryOne<User>(
    'SELECT id, name, email FROM users WHERE id = ?',
    [1]
  )

  return NextResponse.json({ users, user })
}
```

### 2. Executing INSERT, UPDATE, DELETE

```typescript
import { NextResponse } from 'next/server'
import { execute } from '@/lib/db'

export async function POST(req: Request) {
  const { name, email } = await req.json()

  const result = await execute(
    'INSERT INTO users (name, email) VALUES (?, ?)',
    [name, email]
  )

  return NextResponse.json({
    message: 'User created',
    insertId: result.insertId,
    affectedRows: result.affectedRows,
  }, { status: 201 })
}
```

### 3. Atomic Transactions

```typescript
import { transaction } from '@/lib/db'
import type { ResultSetHeader } from 'mysql2/promise'

export async function createOrder(userId: number, items: Array<{ name: string; price: number }>) {
  return await transaction(async (conn) => {
    // 1. Insert order
    const [orderRes] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, status) VALUES (?, ?)',
      [userId, 'pending']
    )
    const orderId = orderRes.insertId

    // 2. Insert line items (if any fail, all changes are automatically rolled back)
    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, name, price) VALUES (?, ?, ?)',
        [orderId, item.name, item.price]
      )
    }

    return { orderId, totalItems: items.length }
  })
}
```

### 4. Fetching in React Components with TanStack Query

```typescript
'use client'

import { useQuery } from '@tanstack/react-query'

export function UserList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await fetch('/api/users')
      if (!res.ok) throw new Error('Network error')
      return res.json()
    },
  })

  if (isLoading) return <p>Loading users...</p>
  if (error) return <p>Error loading users</p>

  return (
    <ul>
      {data.users.map((user: any) => (
        <li key={user.id}>{user.name} ({user.email})</li>
      ))}
    </ul>
  )
}
```

---

## Cloud Deployment (Railway, TiDB, Aiven, AWS RDS)

When deploying to platforms like Vercel, Railway, or AWS:

1. Add your `DATABASE_URL` to your production environment variables.
2. If connecting to a cloud provider with SSL (such as TiDB Cloud, Aiven, or Railway), configure SSL:
   - In URL format: `mysql://user:pass@host:port/db?ssl={"rejectUnauthorized":true}`
   - Or set `DB_SSL=true` and `DB_SSL_REJECT_UNAUTHORIZED=false` (if using self-signed cloud certificates).

---

## Project Structure

```
├── scripts/
│   ├── schema.sql                # Tables
│   ├── setup-db.ts               # npm run db:setup
│   ├── test-db.ts                # npm run db:test
│   └── check-content.ts          # npm run content:check
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── (auth)/               # Sign in and sign up
│   │   ├── (app)/                # Everything that needs an account
│   │   │   ├── (tabs)/           # Learn, alphabet, practice, ranking, profile
│   │   │   ├── lesson/[id]/      # Lesson player
│   │   │   ├── practice/session/ # Practice player
│   │   │   └── welcome/          # First-time setup
│   │   └── api/                  # JSON routes, plus speech audio
│   ├── content/                  # Courses, one folder per language
│   ├── components/               # brand, landing, learn, lesson, ui
│   ├── hooks/                    # Learner, course and speech hooks
│   └── lib/
│       ├── db.ts                 # MySQL pool and helpers
│       ├── auth.ts               # Passwords and sessions
│       ├── learning.ts           # Saves and reads progress
│       ├── progress.ts           # XP, streak, review and unlock rules
│       ├── exercises.ts          # Turns course items into exercises
│       └── tts.ts                # Neural speech when the device has no voice
└── .env.example
```

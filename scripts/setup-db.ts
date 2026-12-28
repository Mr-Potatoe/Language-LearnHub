import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import mysql from 'mysql2/promise'
import { getDbConfig } from '../src/lib/db'

const envFile = ['.env.local', '.env'].map((f) => path.resolve(process.cwd(), f)).find((f) => fs.existsSync(f))
dotenv.config(envFile ? { path: envFile } : undefined)

/** Creates the configured database if it is missing, then applies scripts/schema.sql. */
async function run() {
  const config = getDbConfig()
  const url = config.uri ? new URL(config.uri) : null
  const database = url ? decodeURIComponent(url.pathname.slice(1)) : config.database

  if (!database || !/^[A-Za-z0-9_]+$/.test(database)) {
    throw new Error('Set a database name (letters, numbers, underscores) in DATABASE_URL or DB_NAME.')
  }

  const connection = await mysql.createConnection({
    host: url ? url.hostname : config.host,
    port: url ? Number(url.port || 3306) : config.port,
    user: url ? decodeURIComponent(url.username) : config.user,
    password: url ? decodeURIComponent(url.password) : config.password,
    ssl: config.ssl,
    multipleStatements: true,
  })

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    )
    await connection.changeUser({ database })
    await connection.query(fs.readFileSync(path.resolve(process.cwd(), 'scripts/schema.sql'), 'utf8'))
    const [tables] = await connection.query<mysql.RowDataPacket[]>('SHOW TABLES')
    console.log(`Database "${database}" is ready with ${tables.length} tables.`)
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error('Database setup failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})

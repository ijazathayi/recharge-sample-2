import { neon } from '@neondatabase/serverless'

/**
 * Returns a tagged-template SQL client, or null when no database is configured.
 * Vercel injects env vars for the deployment, so DATABASE_URL only needs to be
 * set in .env for `vercel dev` and in the Vercel project settings for production.
 */
export function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!url) return null
  return neon(url)
}

let schemaReady = false

/** Creates the table on first use so a fresh Neon project needs no manual SQL. */
export async function ensureSchema(sql) {
  if (schemaReady) return
  await sql`
    create table if not exists saved_recharges (
      id          text primary key,
      phone       text not null,
      name        text not null default 'Guest',
      number      text not null,
      operator    text not null,
      plan        text not null default '',
      amount      integer not null default 0,
      status      text not null default 'SUCCESS',
      at_label    text not null default '',
      created_at  timestamptz not null default now()
    )
  `
  await sql`
    create index if not exists saved_recharges_phone_idx
      on saved_recharges (phone, created_at desc)
  `
  schemaReady = true
}

export const normalizePhone = (phone) => String(phone || '').replace(/\D/g, '').slice(-10)

export function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export function toRecord(row) {
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    operator: row.operator,
    plan: row.plan,
    amount: row.amount,
    status: row.status,
    at: row.at_label,
  }
}

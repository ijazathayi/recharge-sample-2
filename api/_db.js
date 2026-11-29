import { neon } from '@neondatabase/serverless'
import { createHash, randomBytes } from 'node:crypto'

/** Passwords are stored as `salt:sha256(salt + password)`. */
export function hashPassword(plain) {
  const salt = randomBytes(16).toString('hex')
  const digest = createHash('sha256').update(salt + plain).digest('hex')
  return `${salt}:${digest}`
}

export function checkPassword(plain, stored) {
  const value = String(stored || '')
  const at = value.indexOf(':')
  if (at < 0) return false
  const salt = value.slice(0, at)
  const digest = value.slice(at + 1)
  if (!salt || !digest) return false
  const attempt = createHash('sha256').update(salt + String(plain || '')).digest('hex')
  return attempt === digest
}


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

export const normalizePhone = (phone) => String(phone || '').replace(/\D/g, '').slice(-10)
export const isIndianMobile = (phone) => /^[6-9]\d{9}$/.test(phone)

/**
 * Mobile numbers allowed into the admin console, from ADMIN_PHONES (comma
 * separated). Only the server decides this, so the browser cannot grant itself
 * admin access. Unset means no account is an admin.
 */
export function isAdminPhone(phone) {
  const number = normalizePhone(phone)
  if (!number) return false
  return String(process.env.ADMIN_PHONES || process.env.ADMIN_PHONE || '')
    .split(',')
    .map((value) => normalizePhone(value))
    .filter(Boolean)
    .includes(number)
}
export const sha256 = (value) => createHash('sha256').update(String(value)).digest('hex')
export const newToken = () => randomBytes(32).toString('base64url')

export const SESSION_COOKIE = 'rc_session'
export const SESSION_SECONDS = 60 * 60 * 24 * 30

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

export function readCookie(req, name) {
  const raw = req.headers?.cookie || ''
  for (const part of raw.split(';')) {
    const at = part.indexOf('=')
    if (at < 0) continue
    if (part.slice(0, at).trim() === name) return decodeURIComponent(part.slice(at + 1).trim())
  }
  return ''
}

export function sessionCookie(req, token, maxAge = SESSION_SECONDS) {
  const proto = req.headers?.['x-forwarded-proto'] || ''
  const secure = Boolean(process.env.VERCEL) || proto === 'https'
  const attrs = [`${SESSION_COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`]
  if (secure) attrs.push('Secure')
  return attrs.join('; ')
}

let schemaReady = false

/** Creates every table on first use so a fresh Neon project needs no manual SQL. */
export async function ensureSchema(sql) {
  if (schemaReady) return
  await sql`
    create table if not exists users (
      id uuid primary key default gen_random_uuid(),
      phone text unique not null,
      name text not null default '',
      email text not null default '',
      password text not null default '',
      attempts integer not null default 0,
      created_at timestamptz not null default now(),
      last_login_at timestamptz
    )
  `
  // Existing databases predate password login, so add the new columns in place.
  await sql`alter table users add column if not exists password text not null default ''`
  await sql`alter table users add column if not exists attempts integer not null default 0`
  await sql`
    create table if not exists sessions (
      token_hash text primary key,
      user_id uuid not null references users(id) on delete cascade,
      created_at timestamptz not null default now(),
      expires_at timestamptz not null
    )
  `
  await sql`
    create table if not exists wallets (
      user_id uuid primary key references users(id) on delete cascade,
      balance_paise bigint not null default 0,
      updated_at timestamptz not null default now()
    )
  `
  await sql`
    create table if not exists wallet_txns (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      kind text not null check (kind in ('topup', 'debit', 'refund')),
      amount_paise bigint not null,
      balance_after_paise bigint not null,
      note text not null default '',
      ref_id text,
      created_at timestamptz not null default now()
    )
  `
  await sql`create index if not exists wallet_txns_user_idx on wallet_txns (user_id, created_at desc)`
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

/** The signed-in user for this request, or null. */
export async function sessionUser(sql, req) {
  const token = readCookie(req, SESSION_COOKIE)
  if (!token) return null
  const rows = await sql`
    select u.id, u.phone, u.name, u.email, u.created_at
    from sessions s
    join users u on u.id = s.user_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now()
    limit 1
  `
  return rows[0] ?? null
}

export function publicUser(row) {
  return {
    id: row.id,
    phone: row.phone,
    name: row.name || 'Recharge user',
    email: row.email || '',
    isAdmin: isAdminPhone(row.phone),
    memberSince: new Date(row.created_at).toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    }),
  }
}

export async function walletState(sql, userId, limit = 20) {
  const balanceRows = await sql`select balance_paise from wallets where user_id = ${userId}`
  const txns = await sql`
    select id, kind, amount_paise, balance_after_paise, note, ref_id, created_at
    from wallet_txns
    where user_id = ${userId}
    order by created_at desc
    limit ${limit}
  `
  return {
    balance: Number(balanceRows[0]?.balance_paise ?? 0) / 100,
    txns: txns.map((t) => ({
      id: t.id,
      kind: t.kind,
      amount: Number(t.amount_paise) / 100,
      balanceAfter: Number(t.balance_after_paise) / 100,
      note: t.note,
      ref: t.ref_id || '',
      at: new Date(t.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    })),
  }
}

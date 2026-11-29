import {
  SESSION_SECONDS,
  ensureSchema,
  getSql,
  hashPassword,
  isIndianMobile,
  newToken,
  normalizePhone,
  publicUser,
  sendJson,
  sessionCookie,
  sha256,
  walletState,
} from '../_db.js'

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)

/** Create an account: mobile number (unique), password, name, email. */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const phone = normalizePhone(body.phone)
  const password = String(body.password || '')
  const name = String(body.name || '').trim().slice(0, 80)
  const email = String(body.email || '').trim().toLowerCase().slice(0, 160)

  if (!isIndianMobile(phone)) return sendJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number' })
  if (!name) return sendJson(res, 400, { error: 'Enter your name' })
  if (!isEmail(email)) return sendJson(res, 400, { error: 'Enter a valid email address' })
  if (password.length < 6) return sendJson(res, 400, { error: 'Password must be at least 6 characters' })

  try {
    await ensureSchema(sql)

    const existing = await sql`select id from users where phone = ${phone} limit 1`
    if (existing[0]) return sendJson(res, 409, { error: 'This mobile number is already registered. Log in instead.' })

    const userRows = await sql`
      insert into users (phone, name, email, password, last_login_at)
      values (${phone}, ${name}, ${email}, ${hashPassword(password)}, now())
      returning id, phone, name, email, created_at
    `
    const user = userRows[0]
    await sql`insert into wallets (user_id) values (${user.id}) on conflict (user_id) do nothing`

    const token = newToken()
    await sql`
      insert into sessions (token_hash, user_id, expires_at)
      values (${sha256(token)}, ${user.id}, now() + ${`${SESSION_SECONDS} seconds`}::interval)
    `

    res.setHeader('Set-Cookie', sessionCookie(req, token))
    return sendJson(res, 201, { ok: true, user: publicUser(user), wallet: await walletState(sql, user.id) })
  } catch (err) {
    return sendJson(res, 500, { error: 'Could not create the account', detail: String(err?.message || err) })
  }
}

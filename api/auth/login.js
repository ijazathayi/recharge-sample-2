import {
  SESSION_SECONDS,
  checkPassword,
  ensureSchema,
  getSql,
  isIndianMobile,
  newToken,
  normalizePhone,
  publicUser,
  sendJson,
  sessionCookie,
  sha256,
  walletState,
} from '../_db.js'

const MAX_ATTEMPTS = 5

/** Login with mobile number + password. The mobile number is the unique key. */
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

  if (!isIndianMobile(phone)) return sendJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number' })
  if (!password) return sendJson(res, 400, { error: 'Enter your password' })

  try {
    await ensureSchema(sql)

    const rows = await sql`
      select id, phone, name, email, password, attempts, created_at
      from users
      where phone = ${phone}
      limit 1
    `
    const user = rows[0]
    if (!user) return sendJson(res, 404, { error: 'This number is not registered. Create an account first.' })
    if (Number(user.attempts) >= MAX_ATTEMPTS) {
      return sendJson(res, 429, { error: 'Too many wrong attempts. Reset your password to continue.' })
    }

    if (!checkPassword(password, user.password)) {
      await sql`update users set attempts = attempts + 1 where id = ${user.id}`
      return sendJson(res, 400, { error: 'Incorrect password. Please check and try again.' })
    }

    await sql`update users set attempts = 0, last_login_at = now() where id = ${user.id}`
    await sql`insert into wallets (user_id) values (${user.id}) on conflict (user_id) do nothing`

    const token = newToken()
    await sql`
      insert into sessions (token_hash, user_id, expires_at)
      values (${sha256(token)}, ${user.id}, now() + ${`${SESSION_SECONDS} seconds`}::interval)
    `
    await sql`delete from sessions where expires_at < now()`

    res.setHeader('Set-Cookie', sessionCookie(req, token))
    return sendJson(res, 200, { ok: true, user: publicUser(user), wallet: await walletState(sql, user.id) })
  } catch (err) {
    return sendJson(res, 500, { error: 'Login failed', detail: String(err?.message || err) })
  }
}

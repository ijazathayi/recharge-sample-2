import {
  SESSION_SECONDS,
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const phone = normalizePhone(body.phone)
  const code = String(body.code || '').replace(/\D/g, '')
  const name = String(body.name || '').trim().slice(0, 80)

  if (!isIndianMobile(phone)) return sendJson(res, 400, { error: 'Invalid mobile number' })
  if (code.length !== 6) return sendJson(res, 400, { error: 'Enter the 6-digit code' })

  try {
    await ensureSchema(sql)

    const rows = await sql`
      select id, code_hash, attempts from otp_codes
      where phone = ${phone} and consumed_at is null and expires_at > now()
      order by created_at desc
      limit 1
    `
    const otp = rows[0]
    if (!otp) return sendJson(res, 400, { error: 'This code has expired. Request a new one.' })
    if (otp.attempts >= MAX_ATTEMPTS) {
      return sendJson(res, 429, { error: 'Too many wrong attempts. Request a new code.' })
    }

    const hash = sha256(`${phone}:${code}:${process.env.OTP_SECRET || 'recharge-prototype'}`)
    if (hash !== otp.code_hash) {
      await sql`update otp_codes set attempts = attempts + 1 where id = ${otp.id}`
      return sendJson(res, 400, { error: 'Incorrect code. Please check and try again.' })
    }

    await sql`update otp_codes set consumed_at = now() where id = ${otp.id}`

    const userRows = await sql`
      insert into users (phone, name, last_login_at)
      values (${phone}, ${name}, now())
      on conflict (phone) do update
        set last_login_at = now(),
            name = case when ${name} = '' then users.name else ${name} end
      returning id, phone, name, email, created_at
    `
    const user = userRows[0]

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
    return sendJson(res, 500, { error: 'Verification failed', detail: String(err?.message || err) })
  }
}

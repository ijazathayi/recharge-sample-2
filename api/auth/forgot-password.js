import { ensureSchema, getSql, hashPassword, isIndianMobile, normalizePhone, sendJson } from '../_db.js'

/**
 * Password reset without OTP, SMS or email: the server sets a fresh temporary
 * password and returns it once, so the user can log in with it immediately.
 * No other service is involved.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const phone = normalizePhone(body.phone)

  if (!isIndianMobile(phone)) return sendJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number' })

  try {
    await ensureSchema(sql)

    const rows = await sql`select id from users where phone = ${phone} limit 1`
    if (!rows[0]) return sendJson(res, 404, { error: 'This number is not registered. Create an account first.' })

    // Readable but random: 3 blocks of 4 characters.
    const raw = Math.random().toString(36).slice(2, 10).toUpperCase()
    const temporaryPassword = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`

    await sql`
      update users
      set password = ${hashPassword(temporaryPassword)}, attempts = 0
      where id = ${rows[0].id}
    `
    // Any existing session for this account is now stale.
    await sql`delete from sessions where user_id = ${rows[0].id}`

    return sendJson(res, 200, { ok: true, temporaryPassword })
  } catch (err) {
    return sendJson(res, 500, { error: 'Could not reset the password', detail: String(err?.message || err) })
  }
}

import { SESSION_COOKIE, ensureSchema, getSql, readCookie, sendJson, sessionCookie, sha256 } from '../_db.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  try {
    await ensureSchema(sql)
    const token = readCookie(req, SESSION_COOKIE)
    if (token) await sql`delete from sessions where token_hash = ${sha256(token)}`
    res.setHeader('Set-Cookie', sessionCookie(req, '', 0))
    return sendJson(res, 200, { ok: true })
  } catch (err) {
    return sendJson(res, 500, { error: 'Could not sign out', detail: String(err?.message || err) })
  }
}

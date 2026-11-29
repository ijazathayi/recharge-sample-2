import { ensureSchema, getSql, publicUser, sendJson, sessionUser, walletState } from '../_db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  try {
    await ensureSchema(sql)
    const user = await sessionUser(sql, req)
    if (!user) return sendJson(res, 401, { error: 'Not signed in' })
    return sendJson(res, 200, { user: publicUser(user), wallet: await walletState(sql, user.id) })
  } catch (err) {
    return sendJson(res, 500, { error: 'Could not load the session', detail: String(err?.message || err) })
  }
}

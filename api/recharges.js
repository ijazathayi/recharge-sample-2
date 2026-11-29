import { ensureSchema, getSql, sendJson, sessionUser, toRecord } from './_db.js'

/**
 * Saved recharge attempts for the signed-in user.
 *
 *   GET    /api/recharges          list the latest 50
 *   POST   /api/recharges          body: { record }
 *   DELETE /api/recharges?id=RC1   remove one
 *   DELETE /api/recharges?all=1    remove all
 *
 * The phone number always comes from the session cookie, never from the request,
 * so one user cannot read or delete another user's records.
 */
export default async function handler(req, res) {
  const sql = getSql()
  if (!sql) {
    return sendJson(res, 503, {
      error: 'Database not configured',
      hint: 'Set DATABASE_URL (Neon connection string) and redeploy.',
    })
  }

  try {
    await ensureSchema(sql)
    const user = await sessionUser(sql, req)
    if (!user) return sendJson(res, 401, { error: 'Sign in to see saved recharges' })
    const phone = user.phone

    if (req.method === 'GET') {
      const rows = await sql`
        select id, name, number, operator, plan, amount, status, at_label
        from saved_recharges
        where phone = ${phone}
        order by created_at desc
        limit 50
      `
      return sendJson(res, 200, { records: rows.map(toRecord) })
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
      const r = body.record || {}
      if (!r.id) return sendJson(res, 400, { error: 'record.id is required' })

      await sql`
        insert into saved_recharges (id, phone, name, number, operator, plan, amount, status, at_label)
        values (
          ${String(r.id).slice(0, 40)},
          ${phone},
          ${String(r.name || user.name || 'Guest').slice(0, 80)},
          ${String(r.number || '').slice(0, 30)},
          ${String(r.operator || '').slice(0, 60)},
          ${String(r.plan || '').slice(0, 120)},
          ${Number(r.amount) || 0},
          ${String(r.status || 'SUCCESS').slice(0, 20)},
          ${String(r.at || '').slice(0, 60)}
        )
        on conflict (id) do nothing
      `
      return sendJson(res, 201, { ok: true })
    }

    if (req.method === 'DELETE') {
      if (req.query?.all) {
        await sql`delete from saved_recharges where phone = ${phone}`
        return sendJson(res, 200, { ok: true, cleared: true })
      }

      const id = String(req.query?.id || '')
      if (!id) return sendJson(res, 400, { error: 'id or all=1 is required' })
      await sql`delete from saved_recharges where phone = ${phone} and id = ${id}`
      return sendJson(res, 200, { ok: true })
    }

    res.setHeader('Allow', 'GET, POST, DELETE')
    return sendJson(res, 405, { error: 'Method not allowed' })
  } catch (err) {
    return sendJson(res, 500, { error: 'Database request failed', detail: String(err?.message || err) })
  }
}

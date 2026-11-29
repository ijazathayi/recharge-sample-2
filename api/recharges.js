import { ensureSchema, getSql, normalizePhone, sendJson, toRecord } from './_db.js'

/**
 * Saved recharge attempts.
 *
 *   GET    /api/recharges?phone=9876543210          list the latest 50
 *   POST   /api/recharges                           body: { phone, record }
 *   DELETE /api/recharges?phone=9876543210&id=RC1   remove one
 *   DELETE /api/recharges?phone=9876543210&all=1    remove all for that phone
 *
 * Prototype-level access control: rows are keyed by the phone number the browser
 * sends, with no session of its own. Fine for a demo, not for real user data.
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

    if (req.method === 'GET') {
      const phone = normalizePhone(req.query?.phone)
      if (!phone) return sendJson(res, 400, { error: 'phone is required' })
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
      const phone = normalizePhone(body.phone)
      const r = body.record || {}
      if (!phone || !r.id) return sendJson(res, 400, { error: 'phone and record.id are required' })

      await sql`
        insert into saved_recharges (id, phone, name, number, operator, plan, amount, status, at_label)
        values (
          ${String(r.id).slice(0, 40)},
          ${phone},
          ${String(r.name || 'Guest').slice(0, 80)},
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
      const phone = normalizePhone(req.query?.phone)
      if (!phone) return sendJson(res, 400, { error: 'phone is required' })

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

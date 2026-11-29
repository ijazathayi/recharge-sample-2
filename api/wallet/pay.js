import { ensureSchema, getSql, sendJson, sessionUser, walletState } from '../_db.js'

/**
 * Debits the wallet for a recharge. The conditional UPDATE is the concurrency
 * guard: two parallel payments cannot take the balance below zero. Supplying a
 * refId makes the debit idempotent, so a retried request never double-charges.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const paise = Math.round(Number(body.amount) * 100)
  const refId = String(body.refId || '').slice(0, 40)
  const note = String(body.note || 'Recharge payment').slice(0, 120)

  if (!Number.isFinite(paise) || paise <= 0) return sendJson(res, 400, { error: 'Invalid amount' })

  try {
    await ensureSchema(sql)
    const user = await sessionUser(sql, req)
    if (!user) return sendJson(res, 401, { error: 'Not signed in' })

    if (refId) {
      const done = await sql`
        select 1 from wallet_txns
        where user_id = ${user.id} and kind = 'debit' and ref_id = ${refId}
        limit 1
      `
      if (done.length) return sendJson(res, 200, { ok: true, duplicate: true, wallet: await walletState(sql, user.id) })
    }

    const updated = await sql`
      update wallets
      set balance_paise = balance_paise - ${paise}, updated_at = now()
      where user_id = ${user.id} and balance_paise >= ${paise}
      returning balance_paise
    `
    if (!updated.length) {
      const wallet = await walletState(sql, user.id)
      return sendJson(res, 402, { error: 'Not enough wallet balance', wallet })
    }

    const balance = Number(updated[0].balance_paise)
    await sql`
      insert into wallet_txns (user_id, kind, amount_paise, balance_after_paise, note, ref_id)
      values (${user.id}, 'debit', ${paise}, ${balance}, ${note}, ${refId || null})
    `
    return sendJson(res, 200, { ok: true, wallet: await walletState(sql, user.id) })
  } catch (err) {
    return sendJson(res, 500, { error: 'Payment failed', detail: String(err?.message || err) })
  }
}

import { ensureSchema, getSql, sendJson, sessionUser, walletState } from '../_db.js'

const MAX_TOPUP = 10000

/**
 * Adds money to the wallet ledger. There is no payment gateway connected, so
 * this credits the balance directly — replacing it with a Razorpay/Stripe
 * webhook is the only change needed to take real money.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed' })
  }

  const sql = getSql()
  if (!sql) return sendJson(res, 503, { error: 'Database not configured' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const amount = Math.round(Number(body.amount) * 100)
  if (!Number.isFinite(amount) || amount < 100 || amount > MAX_TOPUP * 100) {
    return sendJson(res, 400, { error: `Top-up must be between ₹1 and ₹${MAX_TOPUP}` })
  }

  try {
    await ensureSchema(sql)
    const user = await sessionUser(sql, req)
    if (!user) return sendJson(res, 401, { error: 'Not signed in' })

    const balanceRows = await sql`
      insert into wallets (user_id, balance_paise)
      values (${user.id}, ${amount})
      on conflict (user_id) do update
        set balance_paise = wallets.balance_paise + ${amount}, updated_at = now()
      returning balance_paise
    `
    const balance = Number(balanceRows[0].balance_paise)
    await sql`
      insert into wallet_txns (user_id, kind, amount_paise, balance_after_paise, note, ref_id)
      values (${user.id}, 'topup', ${amount}, ${balance}, 'Wallet top-up (simulated)', ${`TOP-${Date.now()}`})
    `
    return sendJson(res, 200, { ok: true, wallet: await walletState(sql, user.id) })
  } catch (err) {
    return sendJson(res, 500, { error: 'Top-up failed', detail: String(err?.message || err) })
  }
}

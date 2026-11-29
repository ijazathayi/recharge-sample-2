import { ensureSchema, getSql, isIndianMobile, normalizePhone, sendJson, sha256 } from '../_db.js'
import { sendSms } from '../_sms.js'

const OTP_SECONDS = 300
const RESEND_SECONDS = 45
const MAX_PER_HOUR = 6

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

    const recent = await sql`
      select created_at from otp_codes
      where phone = ${phone} and created_at > now() - interval '1 hour'
      order by created_at desc
    `
    if (recent.length >= MAX_PER_HOUR) {
      return sendJson(res, 429, { error: 'Too many codes requested for this number. Try again later.' })
    }
    const last = recent[0] ? new Date(recent[0].created_at).getTime() : 0
    const wait = Math.ceil((RESEND_SECONDS * 1000 - (Date.now() - last)) / 1000)
    if (last && wait > 0) {
      return sendJson(res, 429, { error: `Please wait ${wait}s before requesting another code`, retryAfter: wait })
    }

    const code = String(Math.floor(100000 + Math.random() * 900000))
    const hash = sha256(`${phone}:${code}:${process.env.OTP_SECRET || 'recharge-prototype'}`)
    await sql`
      insert into otp_codes (phone, code_hash, expires_at)
      values (${phone}, ${hash}, now() + ${`${OTP_SECONDS} seconds`}::interval)
    `

    const sms = await sendSms(
      phone,
      `Your Recharge verification code is ${code}. It expires in 5 minutes. Do not share it with anyone.`,
    )
    // Until an SMS provider is connected nobody could receive a code, so the code
    // comes back in the response (prototype mode). Set OTP_DEV_MODE=0 to disable
    // once real SMS delivery is live.
    const devMode = process.env.OTP_DEV_MODE !== '0'

    return sendJson(res, 200, {
      ok: true,
      sentTo: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
      expiresInSeconds: OTP_SECONDS,
      resendAfterSeconds: RESEND_SECONDS,
      delivered: sms.delivered,
      ...(sms.delivered ? {} : { reason: sms.reason }),
      ...(devMode ? { devCode: code } : {}),
    })
  } catch (err) {
    return sendJson(res, 500, { error: 'Could not send the code', detail: String(err?.message || err) })
  }
}

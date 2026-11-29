/**
 * OTP delivery over a real SMS provider. Nothing is faked: if no provider is
 * configured the send endpoint fails loudly instead of inventing a code path.
 *
 * SMS_PROVIDER=fast2sms   FAST2SMS_API_KEY=...   [FAST2SMS_ROUTE=q|otp]
 * SMS_PROVIDER=msg91      MSG91_AUTH_KEY=...     MSG91_OTP_TEMPLATE_ID=...
 * SMS_PROVIDER=twilio     TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM=+1...
 *
 * India notes
 *  - Every business SMS in India must use a DLT-approved sender ID and template.
 *  - No-DLT routes that still deliver our own code:
 *      Fast2SMS Quick SMS  (FAST2SMS_ROUTE=q, ~₹7/SMS, needs a ₹100 recharge)
 *      Twilio              (sent over an international route, no DLT)
 *  - With a DLT template use FAST2SMS_ROUTE=otp: the code goes into the approved
 *    template's variable, so verification stays on our side.
 */

const TIMEOUT_MS = 10000
const TEN_DIGITS = (phone) => String(phone || '').replace(/\D/g, '').slice(-10)

async function post(url, init) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const smsProvider = () => (process.env.SMS_PROVIDER || '').trim().toLowerCase()

const firstMessage = (value) => {
  if (Array.isArray(value)) return String(value[0] ?? '')
  return String(value ?? '')
}

async function sendFast2Sms(phone, message, code) {
  const key = process.env.FAST2SMS_API_KEY
  if (!key) return { ok: false, reason: 'FAST2SMS_API_KEY is not set' }

  const route = (process.env.FAST2SMS_ROUTE || 'q').toLowerCase()
  const body =
    route === 'otp'
      ? { route: 'otp', variables_values: code, numbers: phone }
      : { route: 'q', message, language: 'english', flash: 0, numbers: phone }

  const res = await post('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: { authorization: key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.ok && (data.return === true || data.status_code === 200)) return { ok: true }
  return { ok: false, reason: firstMessage(data.message) || `HTTP ${res.status}` }
}

async function sendMsg91(phone, _message, code) {
  const key = process.env.MSG91_AUTH_KEY
  const template = process.env.MSG91_OTP_TEMPLATE_ID
  if (!key || !template) return { ok: false, reason: 'MSG91_AUTH_KEY / MSG91_OTP_TEMPLATE_ID is not set' }

  const url =
    'https://control.msg91.com/api/v5/otp' +
    `?template_id=${encodeURIComponent(template)}&mobile=91${phone}&otp=${encodeURIComponent(code)}`
  const res = await post(url, { method: 'POST', headers: { authkey: key } })
  const data = await res.json().catch(() => ({}))
  if (res.ok && String(data.type || '').toLowerCase() !== 'error') return { ok: true }
  return { ok: false, reason: data.message || `HTTP ${res.status}` }
}

async function sendTwilio(phone, message) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM
  if (!sid || !token || !from) return { ok: false, reason: 'Twilio credentials are not set' }

  const res = await post(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: `+91${phone}`, From: from, Body: message }),
  })
  if (res.ok) return { ok: true }
  const data = await res.json().catch(() => ({}))
  return { ok: false, reason: data.message || `HTTP ${res.status}` }
}

export async function sendOtpSms(phone, code) {
  const provider = smsProvider()
  if (!provider) return { ok: false, reason: 'SMS_PROVIDER is not set' }

  const mobile = TEN_DIGITS(phone)
  const message = `${code} is your Recharge verification code. It expires in 5 minutes. Do not share it with anyone.`

  try {
    if (provider === 'fast2sms') return await sendFast2Sms(mobile, message, code)
    if (provider === 'msg91') return await sendMsg91(mobile, message, code)
    if (provider === 'twilio') return await sendTwilio(mobile, message)
    return { ok: false, reason: `Unknown SMS_PROVIDER "${provider}"` }
  } catch (err) {
    const aborted = err?.name === 'AbortError'
    return { ok: false, reason: aborted ? 'SMS provider timed out' : String(err?.message || err) }
  }
}

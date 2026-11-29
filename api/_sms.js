/**
 * OTP delivery. Pick a provider with SMS_PROVIDER and its credentials:
 *
 *   SMS_PROVIDER=fast2sms  FAST2SMS_API_KEY=...
 *   SMS_PROVIDER=msg91     MSG91_AUTH_KEY=...  MSG91_OTP_TEMPLATE_ID=...
 *   SMS_PROVIDER=twilio    TWILIO_ACCOUNT_SID=...  TWILIO_AUTH_TOKEN=...  TWILIO_FROM=+1...
 *
 * Indian numbers need DLT registration (sender ID + approved template) before
 * any provider will deliver transactional SMS there. Until a provider is set,
 * set OTP_DEV_MODE=1 so the API returns the code to the app for testing.
 */
export async function sendSms(phone, message) {
  const provider = (process.env.SMS_PROVIDER || '').toLowerCase().trim()
  if (!provider) return { delivered: false, reason: 'no-provider-configured' }

  try {
    if (provider === 'fast2sms') {
      const key = process.env.FAST2SMS_API_KEY
      if (!key) return { delivered: false, reason: 'missing-fast2sms-key' }
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: { authorization: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ route: 'q', message, language: 'english', flash: 0, numbers: phone }),
      })
      const data = await res.json().catch(() => ({}))
      return { delivered: res.ok && data.return !== false, reason: res.ok ? '' : `fast2sms:${res.status}` }
    }

    if (provider === 'msg91') {
      const key = process.env.MSG91_AUTH_KEY
      const template = process.env.MSG91_OTP_TEMPLATE_ID
      if (!key || !template) return { delivered: false, reason: 'missing-msg91-config' }
      const res = await fetch('https://control.msg91.com/api/v5/flow/', {
        method: 'POST',
        headers: { authkey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ template_id: template, recipients: [{ mobiles: `91${phone}` }] }),
      })
      return { delivered: res.ok, reason: res.ok ? '' : `msg91:${res.status}` }
    }

    if (provider === 'twilio') {
      const sid = process.env.TWILIO_ACCOUNT_SID
      const token = process.env.TWILIO_AUTH_TOKEN
      const from = process.env.TWILIO_FROM
      if (!sid || !token || !from) return { delivered: false, reason: 'missing-twilio-config' }
      const body = new URLSearchParams({ To: `+91${phone}`, From: from, Body: message })
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      })
      return { delivered: res.ok, reason: res.ok ? '' : `twilio:${res.status}` }
    }

    return { delivered: false, reason: `unknown-provider:${provider}` }
  } catch (err) {
    return { delivered: false, reason: String(err?.message || err) }
  }
}

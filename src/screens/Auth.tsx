import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Globe2, ShieldCheck, Zap, Smartphone, Loader2 } from 'lucide-react'
import { Button } from '../components/ui'
import { useApp } from '../lib/state'

export function Splash() {
  const nav = useNavigate()
  const { signedIn, ready } = useApp()
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => nav(signedIn ? '/home' : '/onboarding', { replace: true }), 1300)
    return () => clearTimeout(t)
  }, [nav, signedIn, ready])

  return (
    <div
      style={{
        flex: 1,
        display: 'grid',
        placeItems: 'center',
        background: 'radial-gradient(600px 420px at 50% 10%, #4c1d95 0%, #120c2e 55%, #07050f 100%)',
        color: '#fff',
        textAlign: 'center',
        padding: 30,
      }}
    >
      <div className="anim">
        <div
          style={{
            width: 84,
            height: 84,
            margin: '0 auto 20px',
            borderRadius: 26,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(140deg,#6366f1,#a855f7)',
            boxShadow: '0 20px 50px -18px #a855f7',
          }}
        >
          <Zap size={40} strokeWidth={2.4} />
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1.2 }}>
          Re<span style={{ color: '#c4b5fd' }}>charge</span>
        </div>
        <div style={{ color: '#b9b4e0', fontSize: 13, marginTop: 8, letterSpacing: 0.3 }}>
          Recharge. Pay bills. Relax.
        </div>
        <div style={{ marginTop: 34, display: 'flex', justifyContent: 'center' }}>
          <span className="pulse" style={{ width: 26, height: 4, borderRadius: 99, background: '#fff5' }} />
        </div>
      </div>
    </div>
  )
}

const slides = [
  {
    icon: Smartphone,
    title: 'Recharge any number,\ninstantly',
    text: 'Jio, Airtel, Vi and BSNL — browse live plans by circle and pay in seconds.',
    tint: 'linear-gradient(140deg,#6366f1,#a855f7)',
  },
  {
    icon: Zap,
    title: 'Every bill in\none place',
    text: 'Electricity, water, gas, broadband and DTH. Pay once, get an instant receipt.',
    tint: 'linear-gradient(140deg,#0d9488,#22d3ee)',
  },
  {
    icon: ShieldCheck,
    title: 'Payments you\ncan trust',
    text: 'UPI, cards and netbanking with server-verified payment status and refund tracking.',
    tint: 'linear-gradient(140deg,#e11d48,#f97316)',
  },
]

export function Onboarding() {
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const s = slides[i]
  const last = i === slides.length - 1

  return (
    <div className="screen">
      <div className="topbar" style={{ justifyContent: 'flex-end' }}>
        <button className="link-btn" onClick={() => nav('/login')} style={{ fontSize: 13 }}>
          Skip
        </button>
      </div>

      <div className="screen-body" style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          key={i}
          className="anim"
          style={{
            borderRadius: 30,
            padding: '38px 24px',
            margin: '10px 0 26px',
            background: s.tint,
            color: '#fff',
            boxShadow: '0 26px 60px -30px #4c1d95',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(300px 200px at 90% 0%, rgba(255,255,255,.28), transparent 70%)',
            }}
          />
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 20,
              background: 'rgba(255,255,255,.2)',
              display: 'grid',
              placeItems: 'center',
              marginBottom: 90,
            }}
          >
            <s.icon size={30} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.6, whiteSpace: 'pre-line', lineHeight: 1.25 }}>
            {s.title}
          </div>
        </div>

        <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.65 }}>{s.text}</p>

        <div style={{ display: 'flex', gap: 6, marginTop: 22 }}>
          {slides.map((_, n) => (
            <span
              key={n}
              style={{
                height: 6,
                width: n === i ? 22 : 6,
                borderRadius: 99,
                background: n === i ? 'var(--brand)' : 'var(--line)',
                transition: 'all .25s ease',
              }}
            />
          ))}
        </div>
      </div>

      <div className="screen-footer">
        <Button lg onClick={() => (last ? nav('/login') : setI(i + 1))}>
          {last ? 'Get started' : 'Continue'} <ArrowRight size={17} />
        </Button>
        <p className="center small muted" style={{ marginTop: 10 }}>
          By continuing you agree to our Terms &amp; Privacy Policy
        </p>
      </div>
    </div>
  )
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Try again.')

export function Login() {
  const nav = useNavigate()
  const { requestOtp, verifyOtp } = useApp()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const [delivered, setDelivered] = useState(true)
  const [resendIn, setResendIn] = useState(0)

  const valid = /^[6-9]\d{9}$/.test(phone)

  useEffect(() => {
    if (resendIn <= 0) return
    const t = setInterval(() => setResendIn((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(t)
  }, [resendIn])

  const send = async () => {
    if (!valid) return setErr('Enter a valid 10-digit Indian mobile number')
    setErr('')
    setBusy(true)
    try {
      const res = await requestOtp(phone, name)
      setSentTo(res.sentTo)
      setDelivered(res.delivered)
      setResendIn(res.resendAfterSeconds || 45)
      setOtp('')
      setStep('otp')
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  const verify = async () => {
    if (otp.length !== 6) return setErr('Enter the 6-digit code')
    setErr('')
    setBusy(true)
    try {
      await verifyOtp(phone, otp, name)
      nav('/home', { replace: true })
    } catch (e) {
      setErr(errorText(e))
      setBusy(false)
    }
  }

  return (
    <div className="screen">
      <div style={{ padding: '10px 22px 0' }}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 15,
            background: 'linear-gradient(140deg,var(--brand),var(--brand-2))',
            display: 'grid',
            placeItems: 'center',
            color: '#fff',
          }}
        >
          <Zap size={22} />
        </div>
      </div>

      <div className="screen-body" style={{ padding: '22px 22px 24px' }}>
        {step === 'phone' ? (
          <div className="anim">
            <div className="h1" style={{ fontSize: 26 }}>
              Welcome back
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              Log in with your mobile number. We&apos;ll text you a 6-digit one-time password to verify it&apos;s you.
            </p>

            <div className="mt20 field">
              <label>Mobile number</label>
              <div className="row" style={{ gap: 8 }}>
                <div className="input" style={{ width: 76, textAlign: 'center', padding: 16, color: 'var(--muted)' }}>
                  +91
                </div>
                <input
                  className="input input-xl"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  style={{ flex: 1 }}
                />
              </div>
              {err && (
                <span className="small" style={{ color: 'var(--danger)' }}>
                  {err}
                </span>
              )}
            </div>

            <div className="mt20 field">
              <label>Your name {name ? '' : '(optional)'}</label>
              <input
                className="input"
                placeholder="Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="tiny muted">Used on your receipts and wallet statements.</span>
            </div>

            <div className="mt20">
              <Button lg onClick={send} disabled={!valid || busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="spin" /> Sending code
                  </>
                ) : (
                  'Send OTP'
                )}
              </Button>
            </div>

            <div className="row" style={{ justifyContent: 'center', marginTop: 18, gap: 6 }}>
              <Globe2 size={13} color="var(--muted)" />
              <span className="small muted">Works across India · All operators</span>
            </div>

            <div className="card tint mt20" style={{ boxShadow: 'none' }}>
              <div className="h3">One account, everything saved</div>
              <p className="small muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
                Your number, wallet balance and recharge history live in your account — sign in on any phone to get
                them back.
              </p>
            </div>
          </div>
        ) : (
          <div className="anim">
            <div className="h1" style={{ fontSize: 26 }}>
              Verify your number
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
              Sent to {sentTo || `+91 ${phone}`}
            </p>
            {name.trim() && (
              <p className="tiny muted" style={{ marginTop: 4 }}>
                Signing in as {name.trim()}
              </p>
            )}

            <div className="mt20">
              <OtpBoxes value={otp} onChange={setOtp} onComplete={() => undefined} />
            </div>
            {err && (
              <span className="small" style={{ color: 'var(--danger)', display: 'block', marginTop: 8 }}>
                {err}
              </span>
            )}

            {!delivered && (
              <div className="card tint mt14" style={{ boxShadow: 'none' }}>
                <div className="h3">SMS delivery is not connected</div>
                <p className="tiny muted" style={{ marginTop: 4, lineHeight: 1.55 }}>
                  This code was written to the server log. Add SMS_PROVIDER and its keys to deliver codes to
                  the phone.
                </p>
              </div>
            )}

            <div className="mt20">
              <Button lg onClick={verify} disabled={otp.length !== 6 || busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="spin" /> Verifying
                  </>
                ) : (
                  'Verify & continue'
                )}
              </Button>
            </div>

            <div className="center mt14">
              <button className="link-btn" onClick={() => { setStep('phone'); setErr('') }}>
                Change number
              </button>
              <span className="small muted" style={{ margin: '0 8px' }}>
                ·
              </span>
              <button className="link-btn" onClick={send} disabled={resendIn > 0 || busy}>
                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function OtpBoxes({
  value,
  onChange,
  onComplete,
}: {
  value: string
  onChange: (v: string) => void
  onComplete: () => void
}) {
  const digits = 6
  const refs = useRef<Array<HTMLInputElement | null>>([])

  const fill = (next: string) => {
    onChange(next)
    const index = Math.min(next.length, digits - 1)
    refs.current[index]?.focus()
    if (next.length === digits) onComplete()
  }

  return (
    <div className="row" style={{ gap: 8 }}>
      {Array.from({ length: digits }).map((_, n) => (
        <input
          key={n}
          ref={(el) => {
            refs.current[n] = el
          }}
          inputMode="numeric"
          autoComplete={n === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          autoFocus={n === 0}
          value={value[n] ?? ''}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '').slice(-1)
            const next = (value.slice(0, n) + typed + value.slice(n + 1)).slice(0, digits)
            onChange(next)
            if (typed && n < digits - 1) refs.current[n + 1]?.focus()
            if (next.length === digits) onComplete()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !value[n] && n > 0) refs.current[n - 1]?.focus()
            if (e.key === 'ArrowLeft' && n > 0) refs.current[n - 1]?.focus()
            if (e.key === 'ArrowRight' && n < digits - 1) refs.current[n + 1]?.focus()
          }}
          onPaste={(e) => {
            e.preventDefault()
            const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, digits)
            if (pasted) fill(pasted)
          }}
          style={{
            flex: 1,
            minWidth: 0,
            width: '100%',
            height: 56,
            borderRadius: 14,
            border: `1.5px solid ${value[n] ? 'var(--brand)' : 'var(--line)'}`,
            background: value[n] ? 'var(--brand-soft)' : 'var(--surface)',
            color: 'var(--text)',
            textAlign: 'center',
            fontSize: 20,
            fontWeight: 800,
            fontFamily: 'inherit',
            padding: 0,
            outline: 'none',
            caretColor: 'var(--brand)',
          }}
        />
      ))}
    </div>
  )
}

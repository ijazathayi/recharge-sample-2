import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Globe2, ShieldCheck, Zap, Smartphone, Check } from 'lucide-react'
import { Button } from '../components/ui'
import { useApp } from '../lib/state'

export function Splash() {
  const nav = useNavigate()
  const { signedIn } = useApp()
  useEffect(() => {
    const t = setTimeout(() => nav(signedIn ? '/home' : '/onboarding', { replace: true }), 1700)
    return () => clearTimeout(t)
  }, [nav, signedIn])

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
        <Button
          lg
          onClick={() => (last ? nav('/login') : setI(i + 1))}
        >
          {last ? 'Get started' : 'Continue'} <ArrowRight size={17} />
        </Button>
        <p className="center small muted" style={{ marginTop: 10 }}>
          By continuing you agree to our Terms &amp; Privacy Policy
        </p>
      </div>
    </div>
  )
}

export function Login() {
  const nav = useNavigate()
  const { signIn } = useApp()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [err, setErr] = useState('')
  const valid = /^[6-9]\d{9}$/.test(phone)

  const sendOtp = () => {
    if (!valid) return setErr('Enter a valid 10-digit Indian mobile number')
    setErr('')
    setStep('otp')
  }

  const verify = () => {
    if (otp.length !== 4) return setErr('Enter the 4-digit code')
    signIn(phone, name)
    nav('/home', { replace: true })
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
              Log in with your mobile number. We&apos;ll send a one-time password to verify it&apos;s you.
            </p>

            <div className="mt20 field">
              <label>Mobile number</label>
              <div className="row" style={{ gap: 8 }}>
                <div
                  className="input"
                  style={{ width: 76, textAlign: 'center', padding: 16, color: 'var(--muted)' }}
                >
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
              {err && <span className="small" style={{ color: 'var(--danger)' }}>{err}</span>}
            </div>

            <div className="mt20 field">
              <label>Your name</label>
              <input
                className="input"
                placeholder="Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="tiny muted">Used on your receipts and saved recharges.</span>
            </div>

            <div className="mt20">
              <Button lg onClick={sendOtp} disabled={!valid}>
                Send OTP
              </Button>
            </div>

            <div className="row" style={{ justifyContent: 'center', marginTop: 18, gap: 6 }}>
              <Globe2 size={13} color="var(--muted)" />
              <span className="small muted">Works across India · All operators</span>
            </div>

            <div className="card tint mt20" style={{ boxShadow: 'none' }}>
              <div className="h3">Prototype mode</div>
              <p className="small muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
                No SMS is sent. Use any 10-digit number starting with 6–9, then enter any 4 digits as the OTP.
              </p>
            </div>
          </div>
        ) : (
          <div className="anim">
            <div className="h1" style={{ fontSize: 26 }}>
              Verify your number
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
              Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}
            </p>
            <p className="tiny muted" style={{ marginTop: 4 }}>
              Signing in as {name.trim() || 'Rahul Sharma'}
            </p>

            <div className="mt20">
              <OtpBoxes value={otp} onChange={(v) => setOtp(v)} />
            </div>
            {err && (
              <span className="small" style={{ color: 'var(--danger)', display: 'block', marginTop: 8 }}>
                {err}
              </span>
            )}

            <div className="mt20">
              <Button lg onClick={verify} disabled={otp.length !== 4}>
                Verify &amp; continue
              </Button>
            </div>

            <div className="center mt14">
              <button className="link-btn" onClick={() => setStep('phone')}>
                Change number
              </button>
              <span className="small muted" style={{ margin: '0 8px' }}>
                ·
              </span>
              <button className="link-btn" onClick={() => setOtp('1234')}>
                Auto-fill demo OTP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function OtpBoxes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="row" style={{ gap: 10 }}>
      {[0, 1, 2, 3].map((n) => (
        <div
          key={n}
          style={{
            flex: 1,
            height: 60,
            borderRadius: 16,
            border: `1.5px solid ${value[n] ? 'var(--brand)' : 'var(--line)'}`,
            background: value[n] ? 'var(--brand-soft)' : 'var(--surface)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 22,
            fontWeight: 800,
            position: 'relative',
          }}
        >
          {value[n] ?? ''}
          <input
            inputMode="numeric"
            value={value[n] ?? ''}
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, '')
              const next = (value.slice(0, n) + d + value.slice(n + 1)).slice(0, 4)
              onChange(next)
              const el = e.target.parentElement?.parentElement?.querySelectorAll('input')[n + 1] as
                | HTMLInputElement
                | undefined
              el?.focus()
            }}
            style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', cursor: 'pointer' }}
          />
        </div>
      ))}
      <Check size={0} />
    </div>
  )
}

import { useEffect, useState } from 'react'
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

type Mode = 'login' | 'signup' | 'forgot'

export function Login() {
  const nav = useNavigate()
  const { signIn, signUp, forgotPassword } = useApp()
  const [mode, setMode] = useState<Mode>('login')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [tempPassword, setTempPassword] = useState('')

  const validPhone = /^[6-9]\d{9}$/.test(phone)
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

  const switchMode = (next: Mode) => {
    setMode(next)
    setErr('')
    setPassword('')
    setTempPassword('')
  }

  const submit = async () => {
    setErr('')
    if (!validPhone) return setErr('Enter a valid 10-digit Indian mobile number')

    setBusy(true)
    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Enter your name')
        if (!validEmail) throw new Error('Enter a valid email address')
        if (password.length < 6) throw new Error('Password must be at least 6 characters')
        await signUp({ phone, password, name: name.trim(), email: email.trim() })
        nav('/home', { replace: true })
      } else if (mode === 'login') {
        if (!password) throw new Error('Enter your password')
        await signIn(phone, password)
        nav('/home', { replace: true })
      } else {
        setTempPassword(await forgotPassword(phone))
      }
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  const title = mode === 'signup' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Welcome back'
  const blurb =
    mode === 'signup'
      ? 'Sign up with your mobile number and a password. Your number is your account ID.'
      : mode === 'forgot'
        ? 'Enter your registered mobile number. We will generate a temporary password for you — no OTP, no SMS.'
        : 'Log in with your mobile number and password.'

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
        <div className="anim">
          <div className="row" style={{ gap: 6, marginBottom: 18 }}>
            {(['login', 'signup'] as const).map((key) => (
              <button
                key={key}
                onClick={() => switchMode(key)}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 12,
                  fontWeight: 700,
                  fontSize: 13,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  background: mode === key ? 'var(--brand-soft)' : 'var(--surface)',
                  color: mode === key ? 'var(--brand)' : 'var(--muted)',
                  border: `1.5px solid ${mode === key ? 'var(--brand)' : 'var(--line)'}`,
                }}
              >
                {key === 'login' ? 'Log in' : 'Sign up'}
              </button>
            ))}
          </div>

          <div className="h1" style={{ fontSize: 26 }}>
            {title}
          </div>
          <p className="muted" style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            {blurb}
          </p>

          {mode === 'signup' && (
            <>
              <div className="mt20 field">
                <label>Your name</label>
                <input
                  className="input"
                  placeholder="Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mt20 field">
                <label>Email</label>
                <input
                  className="input"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <span className="tiny muted">Shown on your profile and receipts.</span>
              </div>
            </>
          )}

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
            <span className="tiny muted">Your mobile number is your unique account ID.</span>
          </div>

          {mode !== 'forgot' && (
            <div className="mt20 field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void submit()
                }}
              />
            </div>
          )}

          {err && (
            <span className="small" style={{ color: 'var(--danger)', display: 'block', marginTop: 12 }}>
              {err}
            </span>
          )}

          {tempPassword && (
            <div className="card tint mt20" style={{ boxShadow: 'none' }}>
              <div className="h3">Temporary password</div>
              <div
                style={{
                  marginTop: 10,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--surface)',
                  border: '1.5px dashed var(--brand)',
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  textAlign: 'center',
                }}
              >
                {tempPassword}
              </div>
              <p className="small muted" style={{ marginTop: 8, lineHeight: 1.6 }}>
                This replaces your old password. Use it to log in — you can reset it again anytime.
              </p>
              <div className="mt14">
                <Button
                  onClick={() => {
                    setPassword('')
                    setTempPassword('')
                    switchMode('login')
                  }}
                >
                  Log in with it
                </Button>
              </div>
            </div>
          )}

          <div className="mt20">
            <Button lg onClick={submit} disabled={busy || !validPhone}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> {mode === 'forgot' ? 'Resetting' : 'Please wait'}
                </>
              ) : mode === 'signup' ? (
                'Create account'
              ) : mode === 'forgot' ? (
                'Generate temporary password'
              ) : (
                'Log in'
              )}
            </Button>
          </div>

          <div className="center mt14">
            {mode === 'login' ? (
              <button className="link-btn" onClick={() => switchMode('forgot')}>
                Forgot password?
              </button>
            ) : (
              <button className="link-btn" onClick={() => switchMode('login')}>
                Back to log in
              </button>
            )}
          </div>

          <div className="row" style={{ justifyContent: 'center', marginTop: 18, gap: 6 }}>
            <Globe2 size={13} color="var(--muted)" />
            <span className="small muted">Works across India · All operators</span>
          </div>
        </div>
      </div>
    </div>
  )
}

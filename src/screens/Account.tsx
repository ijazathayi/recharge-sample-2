import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Bell,
  Bookmark,
  ChevronRight,
  CreditCard,
  Headphones,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Phone,
  Share2,
  Star,
  Sun,
  UserRound,
  Wallet,
} from 'lucide-react'
import { Body, Button, Section, TopBar } from '../components/ui'
import { inr } from '../data/mock'
import { useApp } from '../lib/state'

/* ------------------------------------------------------------------ */
/*  Profile                                                           */
/* ------------------------------------------------------------------ */

export function Profile() {
  const nav = useNavigate()
  const { user, theme, toggleTheme, signOut, saved, wallet } = useApp()
  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const rows = [
    {
      icon: Wallet,
      label: 'Recharge wallet',
      sub: `${inr(wallet.balance)} available`,
      action: () => nav('/wallet'),
    },
    {
      icon: Bookmark,
      label: 'Saved recharges',
      sub: `${saved.length} in your account`,
      action: () => nav('/saved'),
    },
    { icon: CreditCard, label: 'Payment methods', sub: 'Recharge wallet balance', action: () => nav('/wallet') },
    { icon: CreditCard, label: 'Saved numbers', sub: '3 connections', action: () => nav('/recharge') },
    { icon: Share2, label: 'Refer & earn', sub: 'Get ₹75 per friend', action: () => nav('/offers') },
    { icon: Bell, label: 'Notifications', sub: 'Alert preferences', action: () => undefined },
    { icon: HelpCircle, label: 'Help & support', sub: 'FAQs, chat and callbacks', action: () => nav('/support') },
    // Operator-only row; the server decides who is an admin.
    ...(user.isAdmin
      ? [{ icon: LayoutDashboard, label: 'Admin console', sub: 'Business dashboard', action: () => nav('/admin') }]
      : []),
  ]

  return (
    <div className="screen">
      <div style={{ padding: '6px 18px 0' }}>
        <div className="h1">Profile</div>
      </div>

      <Body>
        <div className="card anim mt14">
          <div className="row" style={{ gap: 14 }}>
            <div
              className="avatar-ic"
              style={{
                width: 58,
                height: 58,
                borderRadius: 19,
                fontSize: 18,
                background: 'linear-gradient(140deg,#4f46e5,#a855f7)',
              }}
            >
              {initials || 'RC'}
            </div>
            <div style={{ flex: 1 }}>
              <div className="row" style={{ gap: 6 }}>
                <span className="h2">{user.name}</span>
                <BadgeCheck size={16} color="var(--brand)" />
              </div>
              <div className="small muted" style={{ marginTop: 3 }}>
                {user.phone}
              </div>
              <div className="tiny muted" style={{ marginTop: 1 }}>
                {user.email}
              </div>
            </div>
          </div>

          <div className="row mt14" style={{ gap: 8 }}>
            <span className="pill success">Mobile + password</span>
            <span className="pill">Member since {user.memberSince || 'today'}</span>
          </div>
        </div>

        <div className="card tint mt14 between" style={{ padding: 14 }}>
          <div className="row">
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                background: 'var(--surface)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--brand)',
              }}
            >
              {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
            </span>
            <div>
              <div className="h3">{theme === 'dark' ? 'Dark theme' : 'Light theme'}</div>
              <div className="tiny muted" style={{ marginTop: 2 }}>
                Applies across every screen
              </div>
            </div>
          </div>
          <button
            className={`toggle ${theme === 'dark' ? 'on' : ''}`}
            aria-label="Toggle dark theme"
            onClick={toggleTheme}
          />
        </div>

        <Section title="Account" />
        <div className="list">
          {rows.map((r) => (
            <button key={r.label} className="item tap" onClick={r.action}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  background: 'var(--surface-2)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--brand)',
                  flex: 'none',
                }}
              >
                <r.icon size={17} />
              </span>
              <span className="grow">
                <span className="t1" style={{ display: 'block' }}>
                  {r.label}
                </span>
                <span className="t2" style={{ display: 'block' }}>
                  {r.sub}
                </span>
              </span>
              <ChevronRight size={17} color="var(--muted)" />
            </button>
          ))}
        </div>

        <div className="mt14">
          <Button
            variant="ghost"
            onClick={() => {
              signOut()
              nav('/login')
            }}
          >
            <LogOut size={16} /> Log out
          </Button>
        </div>

        <div className="center tiny muted mt14" style={{ lineHeight: 1.7 }}>
          Recharge · v0.2.0
          <br />
          Mobile + password login · wallet ledger · Neon Postgres
        </div>
      </Body>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Support                                                           */
/* ------------------------------------------------------------------ */

const faqs = [
  {
    q: 'My recharge failed but money was debited',
    a: 'Failed recharges are auto-reversed to the source account within 3–5 working days. You can track the status from the transaction receipt.',
  },
  {
    q: 'How long does a mobile recharge take?',
    a: 'Most recharges complete in under 10 seconds. If the operator is slow, the payment shows as pending and completes automatically.',
  },
  {
    q: 'Can I recharge a number from another circle?',
    a: 'Yes. Select the operator and circle for the number you are recharging, even if it is not your own.',
  },
  {
    q: 'Where can I download a bill receipt?',
    a: 'Open any transaction from History and tap Receipt. Every successful payment keeps a receipt for 12 months.',
  },
  {
    q: 'Is my payment information safe?',
    a: 'Payments are verified on the server before a recharge is sent to the operator. This prototype does not process real payments.',
  },
]

export function Support() {
  const nav = useNavigate()
  const { user } = useApp()
  const [open, setOpen] = useState(0)

  const channels = [
    { icon: Phone, label: 'Call support', sub: '1800 123 4567 · 24×7', color: '#4f46e5' },
    { icon: MessageCircle, label: 'WhatsApp', sub: 'Chat with an agent', color: '#0d9488' },
    { icon: Mail, label: 'Email us', sub: 'help@recharge.example', color: '#e11d48' },
  ]

  return (
    <div className="screen">
      <TopBar title="Help & support" />
      <Body>
        <div className="card anim" style={{ padding: 18 }}>
          <div className="row" style={{ gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'var(--brand-soft)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--brand)',
              }}
            >
              <Headphones size={21} />
            </span>
            <div>
              <div className="h2">How can we help?</div>
              <div className="tiny muted" style={{ marginTop: 3 }}>
                Average reply time · under 2 minutes
              </div>
            </div>
          </div>
          <div className="mt14">
            <Button onClick={() => undefined}>
              <MessageCircle size={16} /> Chat with us
            </Button>
          </div>
        </div>

        <Section title="Contact" />
        <div className="list">
          {channels.map((c) => (
            <button key={c.label} className="item tap" onClick={() => undefined}>
              <span className="avatar-ic" style={{ background: c.color, width: 36, height: 36, borderRadius: 12 }}>
                <c.icon size={17} />
              </span>
              <span className="grow">
                <span className="t1" style={{ display: 'block' }}>
                  {c.label}
                </span>
                <span className="t2" style={{ display: 'block' }}>
                  {c.sub}
                </span>
              </span>
              <ChevronRight size={17} color="var(--muted)" />
            </button>
          ))}
        </div>

        <Section title="Frequently asked" />
        <div className="list">
          {faqs.map((f, i) => (
            <div key={f.q} className="card flat" style={{ padding: 14 }}>
              <button
                className="between"
                style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text)', padding: 0, textAlign: 'left' }}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                <span className="small" style={{ fontWeight: 700, lineHeight: 1.5 }}>
                  {f.q}
                </span>
                <ChevronRight
                  size={16}
                  color="var(--muted)"
                  style={{ transform: open === i ? 'rotate(90deg)' : 'none', transition: 'transform .2s ease', flex: 'none' }}
                />
              </button>
              {open === i && (
                <p className="small muted anim" style={{ marginTop: 8, lineHeight: 1.6 }}>
                  {f.a}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="card tint mt14 row" style={{ padding: 14, gap: 10 }}>
          <Star size={18} color="var(--brand)" />
          <div style={{ flex: 1 }}>
            <div className="h3">Rate your experience</div>
            <div className="tiny muted" style={{ marginTop: 3 }}>
              Your feedback shapes the next release.
            </div>
          </div>
          <button className="link-btn" onClick={() => nav('/profile')}>
            Later
          </button>
        </div>

        {user.isAdmin && (
          <div className="center mt14">
            <button className="link-btn" onClick={() => nav('/admin')} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <UserRound size={13} /> View admin console
            </button>
          </div>
        )}
      </Body>
    </div>
  )
}

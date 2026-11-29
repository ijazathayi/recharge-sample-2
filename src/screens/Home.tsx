import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Smartphone,
  Tv,
  Zap,
  Droplets,
  Flame,
  Wifi,
  ChevronRight,
  Plus,
  ArrowUpRight,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { Body, Pill, Section } from '../components/ui'
import { offers, inr } from '../data/mock'
import { useApp } from '../lib/state'

const services = [
  { label: 'Mobile', icon: Smartphone, to: '/recharge', tint: '#4f46e5', bg: '#eef0ff' },
  { label: 'DTH', icon: Tv, to: '/bills/dth', tint: '#1c4fd8', bg: '#e8eeff' },
  { label: 'Electricity', icon: Zap, to: '/bills/electricity', tint: '#b45309', bg: '#fdf3e3' },
  { label: 'Water', icon: Droplets, to: '/bills/water', tint: '#0d9488', bg: '#e2f6f4' },
  { label: 'Gas', icon: Flame, to: '/bills/gas', tint: '#e11d48', bg: '#fdeaf0' },
  { label: 'Broadband', icon: Wifi, to: '/bills/broadband', tint: '#7c3aed', bg: '#f3ecff' },
]

export function Home() {
  const nav = useNavigate()
  const { user, txns, saved, wallet } = useApp()
  const recent = txns.slice(0, 3)
  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="screen">
      <Body>
        <div className="between" style={{ padding: '6px 0 16px' }}>
          <div className="row">
            <div
              className="avatar-ic"
              style={{ background: 'linear-gradient(140deg,#4f46e5,#a855f7)', width: 44, height: 44, borderRadius: 15 }}
            >
              {initials || 'RC'}
            </div>
            <div>
              <div className="small muted">Good evening</div>
              <div className="h3">{user.name}</div>
            </div>
          </div>
          <button className="icon-btn" aria-label="Notifications" onClick={() => nav('/offers')}>
            <Bell size={18} />
          </button>
        </div>

        <div className="hero anim">
          <span className="badge">Instant · 24×7</span>
          <div className="h2" style={{ marginTop: 12, fontSize: 19, lineHeight: 1.35 }}>
            Recharge, pay bills,
            <br />
            earn cashback
          </div>
          <p style={{ fontSize: 12, color: '#e9e5ff', marginTop: 8, maxWidth: 220, lineHeight: 1.55 }}>
            All operators, all circles. Payment verified on our server before every recharge.
          </p>
          <button
            className="btn"
            onClick={() => nav('/recharge')}
            style={{
              marginTop: 16,
              background: '#fff',
              color: '#4338ca',
              padding: '11px 16px',
              fontSize: 13,
              position: 'relative',
              zIndex: 2,
            }}
          >
            Recharge now <ArrowUpRight size={15} />
          </button>
        </div>

        <Section title="Services" />
        <div className="svc-grid">
          {services.map((s) => (
            <button key={s.label} className="svc tap" onClick={() => nav(s.to)}>
              <span className="ic" style={{ background: s.bg, color: s.tint }}>
                <s.icon size={19} />
              </span>
              {s.label}
            </button>
          ))}
        </div>

        <button
          className="card tint mt14 between"
          onClick={() => nav('/wallet')}
          style={{ padding: '13px 15px', width: '100%', textAlign: 'left', fontFamily: 'inherit', color: 'var(--text)' }}
        >
          <div className="row">
            <span
              className="ic"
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
              <Wallet size={17} />
            </span>
            <div>
              <div className="h3" style={{ fontSize: 13 }}>
                Wallet balance
              </div>
              <div className="tiny muted" style={{ marginTop: 2 }}>
                {inr(wallet.balance)} available · tap to add money
              </div>
            </div>
          </div>
          <ChevronRight size={17} className="muted" />
        </button>

        <button
          className="card tint mt14 between"
          onClick={() => nav('/saved')}
          style={{ padding: '13px 15px', width: '100%', textAlign: 'left', fontFamily: 'inherit', color: 'var(--text)' }}
        >
          <div className="row">
            <span
              className="ic"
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
              <Plus size={17} />
            </span>
            <div>
              <div className="h3" style={{ fontSize: 13 }}>
                Saved recharges
              </div>
              <div className="tiny muted" style={{ marginTop: 2 }}>
                {saved.length > 0
                  ? `${saved.length} saved to your account`
                  : 'Numbers, operator and plan are kept in your account'}
              </div>
            </div>
          </div>
          <ChevronRight size={17} className="muted" />
        </button>

        <Section title="Recent transactions" action="See all" onAction={() => nav('/history')} />
        <div className="list">
          {recent.map((t) => (
            <button key={t.id} className="item tap" onClick={() => nav(`/history/${t.id}`)}>
              <span className="avatar-ic" style={{ background: t.color }}>
                {t.operator.slice(0, 2).toUpperCase()}
              </span>
              <span className="grow">
                <span className="t1" style={{ display: 'block' }}>
                  {t.service}
                </span>
                <span className="t2" style={{ display: 'block' }}>
                  {t.operator} · {t.at}
                </span>
              </span>
              <span style={{ textAlign: 'right' }}>
                <span className="h3" style={{ display: 'block' }}>
                  {inr(t.amount)}
                </span>
                <span style={{ marginTop: 4, display: 'block' }}>
                  <Pill status={t.status} />
                </span>
              </span>
            </button>
          ))}
        </div>

        <Section title="Offers for you" action="View all" onAction={() => nav('/offers')} />
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
          {offers.slice(0, 3).map((o) => (
            <button
              key={o.id}
              onClick={() => nav('/offers')}
              style={{
                flex: '0 0 auto',
                width: 168,
                textAlign: 'left',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 14,
                background: 'var(--surface)',
                color: 'var(--text)',
              }}
            >
              <Sparkles size={16} color="var(--brand)" />
              <div className="h3" style={{ marginTop: 8 }}>
                {o.title}
              </div>
              <div className="tiny muted" style={{ marginTop: 4, lineHeight: 1.45 }}>
                {o.sub}
              </div>
            </button>
          ))}
        </div>
      </Body>
    </div>
  )
}

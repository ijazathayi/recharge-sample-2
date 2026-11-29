import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Lock, TrendingUp, Users, Zap } from 'lucide-react'
import { Pill } from '../components/ui'
import { adminOperatorRows, adminStats, compact, inr, revenueSeries } from '../data/mock'
import { useApp } from '../lib/state'

const kpis = [
  { label: 'Registered users', value: adminStats.users.toLocaleString('en-IN'), sub: '+312 this month', icon: Users },
  { label: 'Transactions', value: adminStats.txns.toLocaleString('en-IN'), sub: '98.6% settled', icon: Zap },
  { label: 'Gross volume', value: compact(adminStats.volume), sub: 'Last 30 days', icon: TrendingUp },
  { label: 'Commission earned', value: compact(adminStats.commission), sub: 'Across operators', icon: BadgeCheck },
  { label: 'Net revenue', value: compact(adminStats.netRevenue), sub: 'After gateway & refunds', icon: ArrowUpRight },
]

/**
 * Route guard for /admin. `isAdmin` comes from the server (ADMIN_PHONES), so a
 * normal account can never flip a local flag and walk in.
 */
export function AdminGate() {
  const { user, signedIn, ready } = useApp()

  if (!ready) {
    return (
      <div className="admin">
        <div className="admin-wrap">
          <div className="stat center" style={{ padding: 30 }}>
            <span className="small muted">Checking your session…</span>
          </div>
        </div>
      </div>
    )
  }

  if (!signedIn || !user.isAdmin) {
    return (
      <div className="admin">
        <div className="admin-wrap">
          <div className="stat" style={{ padding: 32, display: 'grid', gap: 12, justifyItems: 'center', textAlign: 'center' }}>
            <span
              style={{
                width: 46,
                height: 46,
                borderRadius: 15,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Lock size={21} />
            </span>
            <div className="h2">Admins only</div>
            <p className="small muted" style={{ maxWidth: 400, lineHeight: 1.6 }}>
              This console belongs to the operator account. Sign in with the admin mobile number and password to open it.
            </p>
            <div className="row" style={{ gap: 10 }}>
              {signedIn ? (
                <Link className="btn btn-ghost" to="/home">
                  <ArrowLeft size={15} /> Back to app
                </Link>
              ) : (
                <Link className="btn" to="/login">
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <Admin />
}

export function Admin() {
  const { user, theme, toggleTheme, txns } = useApp()
  const max = Math.max(...revenueSeries.map((r) => r.value))

  return (
    <div className="admin">
      <div className="admin-wrap">
        <header className="admin-head">
          <div className="row" style={{ gap: 14 }}>
            <div className="brand-word" style={{ fontSize: 26, fontWeight: 800, letterSpacing: -1 }}>
              Re<span style={{ background: 'linear-gradient(100deg,var(--brand),var(--brand-2))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>charge</span>
            </div>
            <span className="pill" style={{ height: 24 }}>Admin console</span>
            <span className="pill success" style={{ height: 24 }}>Prototype data</span>
            <span className="pill" style={{ height: 24 }}>
              {user.name || 'Operator'} · {user.phone}
            </span>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <Link className="btn btn-ghost" to="/home" style={{ padding: '10px 14px', fontSize: 12.5 }}>
              <ArrowLeft size={15} /> Back to app
            </Link>
          </div>
        </header>

        <div className="stat-grid">
          {kpis.map((k) => (
            <div key={k.label} className="stat">
              <div className="row between">
                <span className="tiny muted" style={{ textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 700 }}>
                  {k.label}
                </span>
                <k.icon size={16} color="var(--brand)" />
              </div>
              <div className="v" style={{ marginTop: 10 }}>
                {k.value}
              </div>
              <div className="tiny muted" style={{ marginTop: 5 }}>
                {k.sub}
              </div>
            </div>
          ))}
        </div>

        <div className="admin-grid">
          <section className="stat" style={{ display: 'grid', gap: 10 }}>
            <div className="row between">
              <div>
                <div className="h2">Revenue trend</div>
                <div className="tiny muted" style={{ marginTop: 3 }}>
                  Net revenue in ₹ lakh, last 6 months
                </div>
              </div>
              <span className="pill success">+18.4% MoM</span>
            </div>
            <div className="bars">
              {revenueSeries.map((r) => (
                <div key={r.label} className="bar-col">
                  <span className="tiny" style={{ fontWeight: 700 }}>
                    ₹{r.value}L
                  </span>
                  <span className="bar" style={{ height: `${(r.value / max) * 120}px` }} />
                  <span className="tiny muted">{r.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="stat">
            <div className="h2">Transaction health</div>
            <div className="tiny muted" style={{ marginTop: 3 }}>
              Last 30 days
            </div>
            <div className="kv mt14">
              <div className="kv-row">
                <span className="k">Successful</span>
                <span className="v" style={{ color: 'var(--success)' }}>
                  {adminStats.success.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Pending</span>
                <span className="v" style={{ color: 'var(--warn)' }}>
                  {adminStats.pending.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="kv-row">
                <span className="k">Failed</span>
                <span className="v" style={{ color: 'var(--danger)' }}>
                  {adminStats.failed.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="divider" />
              <div className="kv-row">
                <span className="k">Success rate</span>
                <span className="v total">94.5%</span>
              </div>
            </div>
            <div
              style={{
                height: 9,
                borderRadius: 99,
                background: 'var(--surface-3)',
                overflow: 'hidden',
                marginTop: 14,
                display: 'flex',
              }}
            >
              <span style={{ width: '94.5%', background: 'linear-gradient(90deg,var(--brand),var(--brand-2))' }} />
              <span style={{ width: '2.1%', background: 'var(--warn)' }} />
              <span style={{ flex: 1, background: 'var(--danger)' }} />
            </div>
          </section>
        </div>

        <div className="admin-grid">
          <section className="stat" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="between" style={{ padding: '16px 16px 6px' }}>
              <div className="h2">Operator performance</div>
              <span className="tiny muted">Commission rate · volume</span>
            </div>
            <div style={{ overflowX: 'auto', padding: '0 6px 8px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Operator</th>
                    <th>Rate</th>
                    <th>Txns</th>
                    <th>Volume</th>
                    <th>Commission</th>
                  </tr>
                </thead>
                <tbody>
                  {adminOperatorRows.map((r) => (
                    <tr key={r.name}>
                      <td style={{ fontWeight: 700 }}>{r.name}</td>
                      <td>{r.rate}%</td>
                      <td>{r.txns.toLocaleString('en-IN')}</td>
                      <td>{compact(r.volume)}</td>
                      <td style={{ fontWeight: 700 }}>{inr(r.commission)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="stat">
            <div className="row between">
              <div className="h2">Latest transactions</div>
              <Link className="link-btn" to="/history">
                Open app
              </Link>
            </div>
            <div className="list mt14" style={{ gap: 8 }}>
              {txns.slice(0, 5).map((t) => (
                <div key={t.id} className="row" style={{ gap: 10 }}>
                  <span className="avatar-ic" style={{ background: t.color, width: 32, height: 32, borderRadius: 10, fontSize: 10 }}>
                    {t.operator.slice(0, 2).toUpperCase()}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="tiny" style={{ fontWeight: 700 }}>
                      {t.service}
                    </div>
                    <div className="tiny muted">{t.id}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="tiny" style={{ fontWeight: 700 }}>
                      {inr(t.amount)}
                    </div>
                    <div style={{ marginTop: 3 }}>
                      <Pill status={t.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="stat between" style={{ padding: 16 }}>
          <div>
            <div className="h3">Settlement cycle</div>
            <div className="tiny muted" style={{ marginTop: 3 }}>
              Next payout to the operating account on 1 Dec 2026
            </div>
          </div>
          <span className="pill success">On schedule</span>
        </div>

        <p className="tiny muted center" style={{ paddingBottom: 10 }}>
          Demo dashboard · every figure is static mock data from this prototype.
        </p>
      </div>
    </div>
  )
}

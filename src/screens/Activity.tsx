import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Copy,
  Download,
  Gift,
  ReceiptText,
  Share2,
  Sparkles,
  LifeBuoy,
} from 'lucide-react'
import { Body, Button, Pill, TopBar } from '../components/ui'
import { inr, offers, type TxnStatus } from '../data/mock'
import { useApp } from '../lib/state'

/* ------------------------------------------------------------------ */
/*  Transaction history                                                */
/* ------------------------------------------------------------------ */

const filters: { id: 'ALL' | TxnStatus; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'SUCCESS', label: 'Success' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'FAILED', label: 'Failed' },
]

export function History() {
  const nav = useNavigate()
  const { txns } = useApp()
  const [filter, setFilter] = useState<'ALL' | TxnStatus>('ALL')

  const list = filter === 'ALL' ? txns : txns.filter((t) => t.status === filter)
  const spent = txns.filter((t) => t.status === 'SUCCESS').reduce((a, t) => a + t.amount, 0)

  return (
    <div className="screen">
      <div style={{ padding: '6px 18px 0' }}>
        <div className="h1">Transactions</div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {txns.length} payments · {inr(spent)} paid
        </div>
      </div>

      <Body>
        <div className="seg mt14">
          {filters.map((f) => (
            <button key={f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="list mt14">
          {list.map((t) => (
            <button key={t.id} className="item tap" onClick={() => nav(`/history/${t.id}`)}>
              <span className="avatar-ic" style={{ background: t.color }}>
                {t.operator.slice(0, 2).toUpperCase()}
              </span>
              <span className="grow">
                <span className="t1" style={{ display: 'block' }}>
                  {t.service}
                </span>
                <span className="t2" style={{ display: 'block' }}>
                  {t.operator} · {t.number} · {t.at}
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

        {list.length === 0 && (
          <div className="card center" style={{ padding: 28, marginTop: 16 }}>
            <ReceiptText size={26} color="var(--muted)" />
            <div className="h3" style={{ marginTop: 10 }}>
              No {filter.toLowerCase()} payments
            </div>
            <p className="small muted" style={{ marginTop: 6 }}>
              Transactions you make will show up here.
            </p>
          </div>
        )}
      </Body>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Transaction detail                                                 */
/* ------------------------------------------------------------------ */

export function TxnDetail() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { txns } = useApp()
  const txn = txns.find((t) => t.id === id)

  if (!txn) {
    return (
      <div className="screen">
        <TopBar title="Transaction" />
        <Body>
          <div className="card center" style={{ padding: 26, marginTop: 20 }}>
            <div className="h2">Transaction not found</div>
            <p className="small muted" style={{ marginTop: 8 }}>
              It may have been cleared from this prototype session.
            </p>
            <div className="mt14">
              <Button onClick={() => nav('/history')}>Back to history</Button>
            </div>
          </div>
        </Body>
      </div>
    )
  }

  const ok = txn.status === 'SUCCESS'

  return (
    <div className="screen">
      <TopBar title="Receipt" />
      <Body>
        <div className="card anim center" style={{ padding: '22px 16px' }}>
          <span className="avatar-ic" style={{ background: txn.color, margin: '0 auto', width: 50, height: 50, borderRadius: 16, fontSize: 15 }}>
            {txn.operator.slice(0, 2).toUpperCase()}
          </span>
          <div style={{ fontSize: 31, fontWeight: 800, letterSpacing: -1.2, marginTop: 12 }}>{inr(txn.amount)}</div>
          <div style={{ marginTop: 8 }}>
            <Pill status={txn.status} />
          </div>
          <div className="small muted" style={{ marginTop: 10 }}>
            {txn.service} · {txn.operator}
          </div>
          <div className="tiny muted" style={{ marginTop: 3 }}>
            {txn.at}
          </div>
        </div>

        <div className="receipt mt14">
          <div className="kv">
            <div className="kv-row">
              <span className="k">Transaction ID</span>
              <span className="v">{txn.id}</span>
            </div>
            <div className="kv-row">
              <span className="k">Provider reference</span>
              <span className="v">{txn.providerId}</span>
            </div>
            <div className="kv-row">
              <span className="k">Number / account</span>
              <span className="v">{txn.number}</span>
            </div>
            <div className="kv-row">
              <span className="k">Payment method</span>
              <span className="v">{txn.method}</span>
            </div>
            <div className="kv-row">
              <span className="k">Convenience fee</span>
              <span className="v">₹0</span>
            </div>
            {(txn.cashback ?? 0) > 0 && (
              <div className="kv-row">
                <span className="k">Cashback applied</span>
                <span className="v" style={{ color: 'var(--success)' }}>
                  − {inr(txn.cashback ?? 0)}
                </span>
              </div>
            )}
            <div className="divider" />
            <div className="kv-row">
              <span className="k">Amount paid</span>
              <span className="v total">{inr(Math.max(0, txn.amount - (txn.cashback ?? 0)))}</span>
            </div>
          </div>
        </div>

        {txn.note && (
          <div className="card tint mt14" style={{ boxShadow: 'none' }}>
            <div className="h3">{ok ? 'Note' : 'Status note'}</div>
            <p className="small muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
              {txn.note}
            </p>
          </div>
        )}

        <div className="row mt14" style={{ gap: 10 }}>
          <Button variant="ghost" onClick={() => undefined}>
            <Download size={16} /> Receipt
          </Button>
          <Button variant="soft" onClick={() => undefined}>
            <Share2 size={16} /> Share
          </Button>
        </div>

        <div className="card tint mt14 row" style={{ padding: 13, gap: 9, cursor: 'pointer' }} onClick={() => nav('/support')}>
          <LifeBuoy size={16} color="var(--brand)" />
          <span className="small" style={{ fontWeight: 600, flex: 1 }}>
            Need help with this payment?
          </span>
          <ArrowLeft size={15} style={{ transform: 'rotate(180deg)' }} color="var(--muted)" />
        </div>
      </Body>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Offers                                                             */
/* ------------------------------------------------------------------ */

export function Offers() {
  const nav = useNavigate()
  const [copied, setCopied] = useState('')

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      /* clipboard may be blocked */
    }
    setCopied(code)
    setTimeout(() => setCopied(''), 1600)
  }

  return (
    <div className="screen">
      <div style={{ padding: '6px 18px 0' }}>
        <div className="h1">Offers</div>
        <div className="small muted" style={{ marginTop: 4 }}>
          Cashback is applied automatically when you pay
        </div>
      </div>

      <Body>
        <div className="hero mt14" style={{ padding: 16 }}>
          <span className="badge">Rewards</span>
          <div className="h2" style={{ marginTop: 10, fontSize: 17 }}>
            ₹10 off every ₹299+ payment
          </div>
          <p style={{ fontSize: 12, color: '#e9e5ff', marginTop: 6 }}>
            Applied at checkout and taken off the wallet debit — no code needed.
          </p>
          <button
            className="btn"
            onClick={() => nav('/history')}
            style={{ marginTop: 12, background: '#fff', color: '#4338ca', padding: '9px 14px', fontSize: 12, position: 'relative', zIndex: 2 }}
          >
            View payments
          </button>
        </div>

        <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
          {offers.map((o) => (
            <div key={o.id} className={`offer ${o.tint} anim`}>
              <span className="glow" />
              <div className="row between" style={{ position: 'relative' }}>
                <span className="pill">{o.badge}</span>
                <Sparkles size={16} color="var(--brand)" />
              </div>
              <div className="h2" style={{ marginTop: 10, position: 'relative' }}>
                {o.title}
              </div>
              <div className="small muted" style={{ marginTop: 5, position: 'relative' }}>
                {o.sub}
              </div>
              <div className="row between mt14" style={{ position: 'relative' }}>
                <button className="offer-code" onClick={() => copy(o.code)}>
                  {copied === o.code ? <BadgeCheck size={13} /> : <Copy size={13} />}
                  {copied === o.code ? 'Copied' : o.code}
                </button>
                <button className="link-btn" onClick={() => nav('/recharge')}>
                  Use offer
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card tint mt14 row" style={{ padding: 14, gap: 10 }}>
          <Gift size={18} color="var(--brand)" />
          <div>
            <div className="h3">Refer a friend</div>
            <div className="tiny muted" style={{ marginTop: 3 }}>
              They recharge once, you both get ₹75. Code REFER75.
            </div>
          </div>
        </div>

        <p className="tiny muted center" style={{ marginTop: 14, lineHeight: 1.6 }}>
          Sample promotions from the demo. Only the automatic ₹10 cashback is applied at checkout —
          codes and referrals are showcased, not redeemable yet.
        </p>
      </Body>
    </div>
  )
}

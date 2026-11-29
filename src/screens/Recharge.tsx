import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Loader2,
  MapPin,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react'
import { Body, Button, Field, Pill, Section, TopBar } from '../components/ui'
import { circles, inr, operators, plans, type TxnStatus } from '../data/mock'
import { useApp } from '../lib/state'

/* ------------------------------------------------------------------ */
/*  Operator detection (mock)                                          */
/* ------------------------------------------------------------------ */

const prefixOwner: Record<string, string> = {
  '70': 'jio',
  '90': 'jio',
  '99': 'airtel',
  '98': 'airtel',
  '96': 'vi',
  '97': 'vi',
  '94': 'bsnl',
  '88': 'bsnl',
}

function detect(digits: string): string | undefined {
  if (digits.length < 2) return undefined
  const byPrefix = prefixOwner[digits.slice(0, 2)]
  if (byPrefix) return byPrefix
  return operators[digits.charCodeAt(1) % operators.length].id
}

const saved = [
  { number: '98765 43210', op: 'Jio', opId: 'jio', label: 'Self' },
  { number: '98110 22334', op: 'Airtel', opId: 'airtel', label: 'Mum' },
  { number: '96001 55221', op: 'Vi', opId: 'vi', label: 'Work' },
]

const formatNumber = (digits: string) =>
  digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits

/* ------------------------------------------------------------------ */
/*  1. Recharge entry                                                  */
/* ------------------------------------------------------------------ */

export function Recharge() {
  const nav = useNavigate()
  const { startDraft } = useApp()
  const [number, setNumber] = useState('')
  const [opId, setOpId] = useState('jio')
  const [circle, setCircle] = useState(circles[0])

  const digits = number.replace(/\D/g, '')
  const valid = /^[6-9]\d{9}$/.test(digits)
  const op = operators.find((o) => o.id === opId) ?? operators[0]

  const onChange = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 10)
    setNumber(d)
    const guess = detect(d)
    if (guess) setOpId(guess)
  }

  const go = () => {
    startDraft({
      service: 'Mobile recharge',
      operator: op.name,
      color: op.color,
      number: formatNumber(digits),
      amount: 0,
      commission: 0,
      planLabel: 'Choose a plan',
      method: 'Recharge Wallet',
    })
    nav('/plans')
  }

  return (
    <div className="screen">
      <TopBar title="Mobile recharge" />
      <Body>
        <div className="card anim">
          <div className="row between">
            <div className="row">
              <span className="op-logo" style={{ background: op.color }}>
                {op.short.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="h3">Recharge number</div>
                <div className="tiny muted" style={{ marginTop: 2 }}>
                  Detected operator · {op.name}
                </div>
              </div>
            </div>
            <Smartphone size={18} color="var(--muted)" />
          </div>

          <div className="row mt14" style={{ gap: 8 }}>
            <div className="input" style={{ width: 64, textAlign: 'center', color: 'var(--muted)', padding: 16 }}>
              +91
            </div>
            <input
              className="input input-xl"
              inputMode="numeric"
              maxLength={10}
              placeholder="98765 43210"
              value={number}
              onChange={(e) => onChange(e.target.value)}
              style={{ flex: 1 }}
            />
          </div>
          {number.length > 0 && !valid && (
            <div className="tiny" style={{ color: 'var(--danger)', marginTop: 8 }}>
              Enter a 10-digit number starting with 6–9
            </div>
          )}
        </div>

        <Section title="Saved numbers" />
        <div className="chips">
          {saved.map((s) => (
            <button
              key={s.number}
              className={`op-chip ${digits === s.number.replace(/\D/g, '') ? 'on' : ''}`}
              onClick={() => {
                setNumber(s.number.replace(/\D/g, ''))
                setOpId(s.opId)
              }}
            >
              <span
                className="avatar-ic"
                style={{ background: operators.find((o) => o.id === s.opId)?.color, width: 22, height: 22, borderRadius: 7, fontSize: 8 }}
              >
                {s.op.slice(0, 2).toUpperCase()}
              </span>
             
              {s.number}
            </button>
          ))}
        </div>

        <Section title="Operator" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {operators.map((o) => (
            <button
              key={o.id}
              className={`op-chip ${o.id === opId ? 'on' : ''}`}
              style={{ justifyContent: 'center', padding: '11px 4px', flexDirection: 'column', gap: 6 }}
              onClick={() => setOpId(o.id)}
            >
              <span className="op-logo" style={{ background: o.color, width: 32, height: 32, borderRadius: 10, fontSize: 10 }}>
                {o.short.slice(0, 2).toUpperCase()}
              </span>
              <span>{o.short}</span>
            </button>
          ))}
        </div>

        <Section title="Circle" />
        <Field label="Telecom circle">
          <div className="row" style={{ position: 'relative' }}>
            <MapPin
              size={16}
              color="var(--muted)"
              style={{ position: 'absolute', left: 14, zIndex: 2, pointerEvents: 'none' }}
            />
            <select
              className="input"
              value={circle}
              onChange={(e) => setCircle(e.target.value)}
              style={{ paddingLeft: 38 }}
            >
              {circles.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </Field>

        <div className="card tint mt14 row" style={{ gap: 10, padding: 13 }}>
          <ShieldCheck size={17} color="var(--brand)" />
          <div className="tiny muted" style={{ lineHeight: 1.5 }}>
            Circle and operator auto-detect. Plan availability is verified before payment is captured.
          </div>
        </div>
      </Body>

      <div className="screen-footer">
        <Button lg onClick={go} disabled={!valid}>
          Browse plans <ArrowRight size={17} />
        </Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  2. Plans / browse                                                  */
/* ------------------------------------------------------------------ */

const categories = ['Popular', 'Unlimited', 'Data', 'Talktime'] as const
type Category = (typeof categories)[number]

export function Plans() {
  const nav = useNavigate()
  const { draft, startDraft } = useApp()
  const [cat, setCat] = useState<Category>('Popular')
  const [picked, setPicked] = useState('p2')

  if (!draft) {
    return (
      <div className="screen">
        <TopBar title="Plans" />
        <Body>
          <div className="card center" style={{ padding: 26, marginTop: 20 }}>
            <div className="h2">Start with a number</div>
            <p className="small muted" style={{ marginTop: 8, lineHeight: 1.6 }}>
              Choose the number you want to recharge first — then we&apos;ll show plans available for its circle.
            </p>
            <div className="mt14">
              <Button onClick={() => nav('/recharge')}>Recharge a number</Button>
            </div>
          </div>
        </Body>
      </div>
    )
  }

  const list = plans.filter((p) => p.category === cat)
  const plan = plans.find((p) => p.id === picked) ?? plans[0]
  const op = operators.find((o) => o.name === draft.operator) ?? operators[0]

  const proceed = () => {
    startDraft({
      ...draft,
      amount: plan.price,
      commission: +((plan.price * op.commission) / 100).toFixed(2),
      planLabel: `${inr(plan.price)} · ${plan.validity}`,
    })
    nav('/confirm')
  }

  return (
    <div className="screen">
      <TopBar title="Choose a plan" />
      <Body>
        <div className="card tint row between" style={{ padding: 14 }}>
          <div className="row">
            <span className="op-logo" style={{ background: draft.color }}>
              {draft.operator.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div className="h3">{draft.number}</div>
              <div className="tiny muted" style={{ marginTop: 2 }}>
                {draft.operator} · prepaid
              </div>
            </div>
          </div>
          <button className="link-btn" onClick={() => nav('/recharge')}>
            Change
          </button>
        </div>

        <div className="seg mt14">
          {categories.map((c) => (
            <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>

        <div className="list mt14">
          {list.map((p) => {
            const on = p.id === picked
            return (
              <button key={p.id} className={`plan ${on ? 'on' : ''}`} onClick={() => setPicked(p.id)}>
                <div style={{ width: 76, flex: 'none' }}>
                  <div className="price">{inr(p.price)}</div>
                  <div className="validity">{p.validity}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="row between">
                    <span className="data">{p.data}</span>
                    {p.tag && <span className="pill success">{p.tag}</span>}
                  </div>
                  <div className="desc">{p.desc}</div>
                </div>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: `2px solid ${on ? 'var(--brand)' : 'var(--line)'}`,
                    display: 'grid',
                    placeItems: 'center',
                    marginTop: 4,
                    flex: 'none',
                  }}
                >
                  {on && <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brand)' }} />}
                </span>
              </button>
            )
          })}
        </div>

        <div className="tiny muted center" style={{ marginTop: 16, lineHeight: 1.6 }}>
          Plans shown are sample data for this prototype.
          <br />
          Circle: {circles[0]}
        </div>
      </Body>

      <div className="screen-footer">
        <Button lg onClick={proceed}>
          Continue · {inr(plan.price)} <ArrowRight size={17} />
        </Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  3. Confirm                                                         */
/* ------------------------------------------------------------------ */

export function Confirm() {
  const nav = useNavigate()
  const { draft, startDraft, wallet, refreshWallet } = useApp()

  // Re-read the balance on entry so a top-up made elsewhere is reflected here.
  useEffect(() => {
    void refreshWallet()
  }, [refreshWallet])

  if (!draft || draft.amount <= 0) {
    return (
      <div className="screen">
        <TopBar title="Confirm payment" />
        <Body>
          <div className="card center" style={{ padding: 26, marginTop: 20 }}>
            <div className="h2">Nothing to pay yet</div>
            <p className="small muted" style={{ marginTop: 8 }}>
              Pick a plan or a bill first — your summary will show up here.
            </p>
            <div className="mt14">
              <Button onClick={() => nav('/recharge')}>Start a recharge</Button>
            </div>
          </div>
        </Body>
      </div>
    )
  }

  // Real discount: ₹10 off any payment of ₹299+, taken off the wallet debit.
  const cashback = draft.amount >= 299 ? 10 : 0
  const total = draft.amount - cashback
  const shortfall = Math.max(0, total - wallet.balance)
  const funded = shortfall === 0
  const addMoney = () => nav(`/wallet?amount=${Math.ceil(shortfall)}`)
  const pay = () => {
    if (!funded) return
    startDraft({ ...draft, method: 'Recharge Wallet', cashback })
    nav('/processing')
  }

  return (
    <div className="screen">
      <TopBar title="Confirm payment" />
      <Body>
        <div className="card anim center" style={{ padding: '22px 16px' }}>
          <span className="avatar-ic" style={{ background: draft.color, margin: '0 auto', width: 52, height: 52, borderRadius: 17, fontSize: 16 }}>
            {draft.operator.slice(0, 2).toUpperCase()}
          </span>
          <div className="h2" style={{ marginTop: 12 }}>
            {draft.service}
          </div>
          <div className="small muted" style={{ marginTop: 4 }}>
            {draft.operator} · {draft.number}
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1.2, marginTop: 14 }}>{inr(draft.amount)}</div>
          <div className="tiny muted" style={{ marginTop: 4 }}>
            {draft.planLabel}
          </div>
        </div>

        <Section title="Payment summary" />
        <div className="card flat">
          <div className="kv">
            <div className="kv-row">
              <span className="k">Plan amount</span>
              <span className="v">{inr(draft.amount)}</span>
            </div>
            <div className="kv-row">
              <span className="k">Convenience fee</span>
              <span className="v" style={{ color: 'var(--success)' }}>
                ₹0
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Instant cashback</span>
              <span className="v" style={{ color: cashback ? 'var(--success)' : 'var(--muted)' }}>
                {cashback ? `− ${inr(cashback)}` : '—'}
              </span>
            </div>
            <div className="divider" />
            <div className="kv-row">
              <span className="k total">You pay</span>
              <span className="v total">{inr(total)}</span>
            </div>
          </div>
        </div>

        <Section title="Pay from wallet" />
        <div className="card flat">
          <div className="row" style={{ gap: 12 }}>
            <span
              className="avatar-ic"
              style={{ background: '#312e81', width: 36, height: 36, borderRadius: 12, fontSize: 10 }}
            >
              EW
            </span>
            <div style={{ flex: 1 }}>
              <div className="h3">Recharge Wallet</div>
              <div className="tiny muted" style={{ marginTop: 2 }}>
                {funded
                  ? `${inr(wallet.balance)} available · ${inr(wallet.balance - total)} left after this payment`
                  : `${inr(wallet.balance)} available`}
              </div>
            </div>
            {funded ? (
              <span className="pill success">Enough balance</span>
            ) : (
              <span className="pill" style={{ color: 'var(--danger)' }}>
                Short by {inr(shortfall)}
              </span>
            )}
          </div>

          <div className="divider" style={{ margin: '14px 0' }} />

          <div className="row tiny muted" style={{ gap: 6, lineHeight: 1.6 }}>
            <ShieldCheck size={13} style={{ flex: 'none', marginTop: 2 }} />
            <span>
              {funded
                ? `${inr(total)} is debited from your wallet the moment the operator accepts this recharge.`
                : `Recharges are paid from wallet cash. Add ${inr(shortfall)} to your wallet, then pay for this recharge.`}
            </span>
          </div>

          {!funded && (
            <div className="mt14">
              <Button onClick={addMoney}>Add {inr(shortfall)} to wallet</Button>
            </div>
          )}
        </div>
      </Body>

      <div className="screen-footer">
        {funded ? (
          <Button lg onClick={pay}>
            Pay {inr(total)} from wallet
          </Button>
        ) : (
          <Button lg onClick={addMoney}>
            Add {inr(shortfall)} to wallet
          </Button>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  4. Processing                                                      */
/* ------------------------------------------------------------------ */

const paySteps = ['Checking your wallet balance', 'Sending request to operator', 'Applying plan to number']

export function Processing() {
  const nav = useNavigate()
  const { draft, lastTxn, completeDraft } = useApp()
  const [step, setStep] = useState(0)
  const settled = useRef(false)
  const [status] = useState<TxnStatus>(() => {
    const r = Math.random()
    return r < 0.86 ? 'SUCCESS' : r < 0.95 ? 'PENDING' : 'FAILED'
  })

  useEffect(() => {
    const i = setInterval(() => setStep((s) => Math.min(s + 1, paySteps.length - 1)), 700)
    return () => clearInterval(i)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      settled.current = true
      void completeDraft(status)
    }, 2400)
    return () => clearTimeout(t)
  }, [completeDraft, status])

  useEffect(() => {
    // Only follow a transaction this screen just completed, never one left over
    // from an earlier attempt (which would show its receipt instead of a new result).
    if (!settled.current || !lastTxn) return
    const t = setTimeout(() => nav('/result', { replace: true }), 500)
    return () => clearTimeout(t)
  }, [lastTxn, nav])

  useEffect(() => {
    if (!draft && !lastTxn) nav('/home', { replace: true })
  }, [draft, lastTxn, nav])

  return (
    <div
      className="screen"
      style={{
        background: 'radial-gradient(500px 380px at 50% 0%, #3b1d8f 0%, #150f2f 60%, #08060f 100%)',
        color: '#fff',
      }}
    >
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: 30, textAlign: 'center' }}>
        <div className="anim" style={{ width: '100%' }}>
          <div
            style={{
              width: 96,
              height: 96,
              margin: '0 auto',
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(255,255,255,.08)',
              border: '1px solid rgba(255,255,255,.16)',
            }}
          >
            <Loader2 size={40} className="spin" color="#c4b5fd" />
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 22, letterSpacing: -0.4 }}>Processing your payment</div>
          <div style={{ fontSize: 13, color: '#b9b4e0', marginTop: 8 }}>
            {draft ? `${draft.operator} · ${draft.number}` : 'Please wait'}
          </div>

          <div style={{ marginTop: 30, display: 'grid', gap: 12, textAlign: 'left', maxWidth: 280, marginInline: 'auto' }}>
            {paySteps.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'now' : 'next'
              return (
                <div key={s} className="row" style={{ gap: 10, opacity: state === 'next' ? 0.45 : 1 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      flex: 'none',
                      background: state === 'done' ? '#22c55e' : 'rgba(255,255,255,.12)',
                      border: state === 'now' ? '2px solid #a78bfa' : 'none',
                    }}
                  >
                    {state === 'done' ? (
                      <CheckCircle2 size={14} color="#fff" />
                    ) : state === 'now' ? (
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#a78bfa' }} />
                    ) : null}
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>{s}</span>
                </div>
              )
            })}
          </div>

          <div style={{ fontSize: 11, color: '#8d88b8', marginTop: 30 }}>Do not close this screen</div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  5. Result                                                          */
/* ------------------------------------------------------------------ */

export function Result() {
  const nav = useNavigate()
  const { lastTxn, wallet } = useApp()

  if (!lastTxn) {
    return (
      <div className="screen">
        <TopBar title="Payment status" />
        <Body>
          <div className="card center" style={{ padding: 26, marginTop: 20 }}>
            <div className="h2">No recent payment</div>
            <p className="small muted" style={{ marginTop: 8 }}>
              Once you complete a recharge or bill payment, its receipt appears here.
            </p>
            <div className="mt14">
              <Button onClick={() => nav('/home')}>Go to home</Button>
            </div>
          </div>
        </Body>
      </div>
    )
  }

  const ok = lastTxn.status === 'SUCCESS'
  const pending = lastTxn.status === 'PENDING'
  // A wallet shortfall is not a dead end: send the user straight to a top-up
  // sized to what the recharge still needs.
  const needsMoney = !ok && !pending && lastTxn.reason === 'insufficient'
  const topUpAmount = Math.max(1, Math.ceil(lastTxn.amount - wallet.balance))

  return (
    <div className="screen">
      <Body>
        <div className="anim" style={{ textAlign: 'center', padding: '26px 0 6px' }}>
          <div className={`result-ic ${ok ? 'ok' : pending ? 'warn' : 'bad'}`}>
            {ok ? <CheckCircle2 size={46} /> : pending ? <Loader2 size={42} /> : <XCircle size={46} />}
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, marginTop: 16, letterSpacing: -0.4 }}>
            {ok ? 'Recharge successful' : pending ? 'Payment pending' : 'Payment failed'}
          </div>
          <div className="small muted" style={{ marginTop: 6 }}>
            {ok
              ? 'Plan applied to the number. Receipt saved in your history.'
              : pending
                ? 'Operator confirmation is taking longer than usual.'
                : 'Nothing was debited from your wallet for this attempt.'}
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1.4, marginTop: 18 }}>{inr(lastTxn.amount)}</div>
          <div className="tiny muted" style={{ marginTop: 4 }}>
            {lastTxn.operator} · {lastTxn.number}
          </div>
        </div>

        <div className="card mt20">
          <div className="kv">
            <div className="kv-row">
              <span className="k">Status</span>
              <span className="v">
                <Pill status={lastTxn.status} />
              </span>
            </div>
            <div className="kv-row">
              <span className="k">Service</span>
              <span className="v">{lastTxn.service}</span>
            </div>
            <div className="kv-row">
              <span className="k">Paid with</span>
              <span className="v">{lastTxn.method}</span>
            </div>
            <div className="kv-row">
              <span className="k">Wallet debit</span>
              <span className="v">{inr(Math.max(0, lastTxn.amount - (lastTxn.cashback ?? 0)))}</span>
            </div>
            <div className="kv-row">
              <span className="k">Transaction ID</span>
              <span className="v">{lastTxn.id}</span>
            </div>
            <div className="divider" />
            <div className="kv-row">
              <span className="k">Cashback applied</span>
              <span className="v" style={{ color: lastTxn.cashback ? 'var(--success)' : 'var(--muted)' }}>
                {lastTxn.cashback ? `− ${inr(lastTxn.cashback)}` : '—'}
              </span>
            </div>
          </div>
        </div>

        {!ok && (
          <div className="card tint mt14" style={{ boxShadow: 'none' }}>
            <div className="h3">{pending ? 'What happens next' : 'Refund details'}</div>
            <p className="small muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
              {pending
                ? 'We will confirm the recharge with the operator shortly. The status updates in your transaction history.'
                : 'No money left your wallet for this attempt, so there is nothing to refund. Top up and try again.'}
            </p>
          </div>
        )}
      </Body>

      <div className="screen-footer">
        {needsMoney ? (
          <Button lg onClick={() => nav(`/wallet?amount=${topUpAmount}`)}>
            Add {inr(topUpAmount)} to wallet
          </Button>
        ) : (
          <Button lg onClick={() => nav(`/history/${lastTxn.id}`)}>
            View receipt <ChevronRight size={17} />
          </Button>
        )}
        <div className="mt8">
          <Button
            variant="ghost"
            onClick={() => nav(needsMoney ? '/home' : !ok ? '/recharge' : '/home')}
          >
            {needsMoney || ok ? 'Back to home' : 'Try again'}
          </Button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Loader2, ShieldCheck, Smartphone, Wallet as WalletIcon } from 'lucide-react'
import { Body, Button, Section, TopBar } from '../components/ui'
import { inr } from '../data/mock'
import { cashbackFor, useApp } from '../lib/state'

const quick = [100, 200, 500, 1000]

const kindLabel = { topup: 'Money added', debit: 'Recharge payment', refund: 'Refund' } as const

export function WalletScreen() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const { wallet, topUp, draft } = useApp()
  // /wallet?amount=164 prefills the shortfall from an under-funded recharge.
  const requested = Math.ceil(Number(params.get('amount')))
  const [amount, setAmount] = useState(
    Number.isFinite(requested) && requested > 0 ? Math.min(10000, requested) : 500,
  )
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState('')

  // Arriving from an under-funded recharge: say what the money is for and
  // offer a way straight back to the payment once the balance covers it.
  const pending = draft && draft.amount > 0 ? draft : null
  // Quote what the payment actually costs, i.e. after cashback, not the plan price.
  const payable = pending ? Math.max(0, pending.amount - cashbackFor(pending.amount)) : 0
  const shortfall = pending ? Math.max(0, payable - wallet.balance) : 0
  // Offer the exact amount the pending payment still needs as a one-tap chip.
  const chips =
    pending && shortfall > 0 && !quick.includes(Math.ceil(shortfall))
      ? [Math.ceil(shortfall), ...quick]
      : quick

  const add = async () => {
    setBusy(true)
    setErr('')
    setDone('')
    try {
      await topUp(amount)
      setDone(`${inr(amount)} added to your wallet`)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Top-up failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen">
      <TopBar title="Wallet" />
      <Body>
        <div
          className="anim"
          style={{
            borderRadius: 24,
            padding: '22px 20px',
            background: 'linear-gradient(140deg,#312e81,#6d28d9 55%,#a855f7)',
            color: '#fff',
            boxShadow: '0 24px 50px -26px #6d28d9',
          }}
        >
          <div className="row" style={{ gap: 8, opacity: 0.85 }}>
            <WalletIcon size={15} />
            <span style={{ fontSize: 12, letterSpacing: 0.4 }}>Recharge Wallet</span>
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: -1.6, marginTop: 12 }}>{inr(wallet.balance)}</div>
          <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 4 }}>Available balance · usable for any recharge</div>
        </div>

        {pending && (
          <div className="card tint mt14 row" style={{ gap: 10, padding: 13 }}>
            <Smartphone size={17} color="var(--brand)" style={{ flex: 'none', marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <div className="h3">
                {pending.service} · {pending.number}
              </div>
              <div className="tiny muted" style={{ marginTop: 3, lineHeight: 1.5 }}>
                {shortfall > 0
                  ? `Add ${inr(shortfall)} to cover this ${inr(payable)} payment.`
                  : `Your balance now covers this ${inr(payable)} payment.`}
              </div>
            </div>
          </div>
        )}

        <Section title="Add money" />
        <div className="card flat">
          <div className="chips">
            {chips.map((q) => (
              <button key={q} className={`op-chip ${amount === q ? 'on' : ''}`} onClick={() => setAmount(q)}>
                {inr(q)}
              </button>
            ))}
          </div>
          <div className="mt14 field">
            <label>Or enter an amount</label>
            <input
              className="input"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(Math.max(1, Math.min(10000, Number(e.target.value.replace(/\D/g, '')) || 0)))}
            />
          </div>
          <div className="mt14">
            <Button onClick={add} disabled={busy || amount < 1}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> Adding
                </>
              ) : (
                `Add ${inr(amount)}`
              )}
            </Button>
          </div>
          {err && (
            <div className="tiny mt8" style={{ color: 'var(--danger)' }}>
              {err}
            </div>
          )}
          {done && (
            <div className="tiny mt8" style={{ color: 'var(--success)' }}>
              {done}
            </div>
          )}
          {pending && shortfall > 0 && done && (
            <div className="tiny mt8" style={{ color: 'var(--danger)' }}>
              Still short by {inr(shortfall)} for this payment.
            </div>
          )}
          {pending && shortfall === 0 && (
            <div className="mt14">
              <Button variant="soft" onClick={() => nav('/confirm')}>
                Continue to payment <ArrowRight size={15} />
              </Button>
            </div>
          )}
          <div className="row tiny muted mt14" style={{ gap: 6 }}>
            <ShieldCheck size={13} />
            Top-ups are simulated — no payment gateway is connected yet.
          </div>
        </div>

        <Section title="Statement" />
        {wallet.txns.length === 0 ? (
          <div className="card center" style={{ padding: 26 }}>
            <div className="h3">No wallet activity yet</div>
            <p className="small muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
              Add money, then pay for a recharge with your wallet balance.
            </p>
            <div className="mt14">
              <Button variant="soft" onClick={() => nav('/recharge')}>
                Recharge a number
              </Button>
            </div>
          </div>
        ) : (
          <div className="list">
            {wallet.txns.map((t) => {
              const credit = t.kind !== 'debit'
              return (
                <div key={t.id} className="item">
                  <span
                    className="avatar-ic"
                    style={{
                      background: credit ? 'var(--success)' : 'var(--brand)',
                      width: 36,
                      height: 36,
                      borderRadius: 12,
                    }}
                  >
                    {credit ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </span>
                  <span className="grow">
                    <span className="t1" style={{ display: 'block' }}>
                      {kindLabel[t.kind]}
                    </span>
                    <span className="t2" style={{ display: 'block' }}>
                      {t.note || t.ref} · {t.at}
                    </span>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <span className="h3" style={{ display: 'block', color: credit ? 'var(--success)' : 'var(--text)' }}>
                      {credit ? '+' : '−'}
                      {inr(t.amount)}
                    </span>
                    <span className="tiny muted">{inr(t.balanceAfter)}</span>
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </Body>
    </div>
  )
}

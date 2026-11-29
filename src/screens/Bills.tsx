import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, FileText, Search, ShieldCheck } from 'lucide-react'
import { Body, Button, Field, Section, TopBar } from '../components/ui'
import { billServices, inr, type BillService } from '../data/mock'
import { useApp } from '../lib/state'

const tints: Record<BillService, string> = {
  electricity: '#b45309',
  water: '#0d9488',
  gas: '#e11d48',
  broadband: '#7c3aed',
  dth: '#1c4fd8',
}

type Bill = { amount: number; due: string; name: string; account: string }

export function Bills() {
  const { type } = useParams<{ type: string }>()
  const key: BillService = type && type in billServices ? (type as BillService) : 'electricity'
  const svc = billServices[key]
  const nav = useNavigate()
  const { startDraft } = useApp()

  const [biller, setBiller] = useState(svc.billers[0])
  const [account, setAccount] = useState('')
  const [err, setErr] = useState('')
  const [bill, setBill] = useState<Bill | null>(null)

  useEffect(() => {
    setBiller(svc.billers[0])
    setAccount('')
    setBill(null)
    setErr('')
  }, [key, svc.billers])

  const fetchBill = () => {
    if (account.trim().length < 6) {
      setErr('Enter at least 6 characters of your account number')
      return
    }
    setErr('')
    const seed = account.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    setBill({
      amount: 180 + ((seed * 37) % 1900),
      due: '5 Dec 2026',
      name: 'Rahul Sharma',
      account: account.trim().toUpperCase(),
    })
  }

  const pay = () => {
    if (!bill) return
    startDraft({
      service: svc.title,
      operator: biller,
      color: tints[key],
      number: bill.account,
      amount: bill.amount,
      commission: +((bill.amount * 0.006).toFixed(2)),
      planLabel: `Bill payment · due ${bill.due}`,
      method: 'Recharge Wallet',
    })
    nav('/confirm')
  }

  return (
    <div className="screen">
      <TopBar title={`${svc.title} bill`} />
      <Body>
        <div className="card anim">
          <div className="row between">
            <div className="h3">{svc.title} bill payment</div>
            <span className="pill success">Instant</span>
          </div>

          <div className="mt14" style={{ display: 'grid', gap: 12 }}>
            <Field label="Bill provider">
              <select className="input" value={biller} onChange={(e) => setBiller(e.target.value)}>
                {svc.billers.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>

            <Field label={svc.label}>
              <input
                className="input"
                placeholder={svc.placeholder}
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value)
                  setBill(null)
                }}
              />
            </Field>
            {err && <span className="tiny" style={{ color: 'var(--danger)' }}>{err}</span>}

            {!bill && (
              <Button variant="soft" onClick={fetchBill}>
                <Search size={16} /> Fetch bill
              </Button>
            )}
          </div>
        </div>

        {bill && (
          <div className="anim">
            <Section title="Bill details" />
            <div className="card">
              <div className="row" style={{ gap: 12 }}>
                <span className="avatar-ic" style={{ background: tints[key] }}>
                  <FileText size={18} />
                </span>
                <div style={{ flex: 1 }}>
                  <div className="h3">{bill.name}</div>
                  <div className="tiny muted" style={{ marginTop: 2 }}>
                    {biller} · {bill.account}
                  </div>
                </div>
                <span className="pill pending">Due {bill.due}</span>
              </div>

              <div className="divider" style={{ margin: '14px 0' }} />

              <div className="kv">
                <div className="kv-row">
                  <span className="k">Bill amount</span>
                  <span className="v">{inr(bill.amount)}</span>
                </div>
                <div className="kv-row">
                  <span className="k">Late fee</span>
                  <span className="v">₹0</span>
                </div>
                <div className="kv-row">
                  <span className="k">Bill month</span>
                  <span className="v">November 2026</span>
                </div>
                <div className="divider" />
                <div className="kv-row">
                  <span className="k total">Payable</span>
                  <span className="v total">{inr(bill.amount)}</span>
                </div>
              </div>
            </div>

            <div className="card tint mt14 row" style={{ padding: 13, gap: 9 }}>
              <ShieldCheck size={16} color="var(--brand)" />
              <span className="tiny muted" style={{ lineHeight: 1.5 }}>
                Bill fetched from the provider in this prototype — nothing is submitted.
              </span>
            </div>
          </div>
        )}

        <Section title="Why pay here" />
        <div className="list">
          {['Instant confirmation from the biller', 'Receipt saved for every payment', 'No convenience fee on any bill'].map(
            (t) => (
              <div key={t} className="item" style={{ padding: '11px 13px' }}>
                <CheckCircle2 size={16} color="var(--success)" />
                <span className="small" style={{ fontWeight: 600 }}>
                  {t}
                </span>
              </div>
            ),
          )}
        </div>
      </Body>

      <div className="screen-footer">
        <Button lg onClick={bill ? pay : fetchBill} disabled={account.trim().length === 0}>
          {bill ? `Pay ${inr(bill.amount)}` : 'Fetch bill'} <ArrowRight size={17} />
        </Button>
      </div>
    </div>
  )
}

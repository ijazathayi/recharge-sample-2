import { useNavigate } from 'react-router-dom'
import { Bookmark, RotateCcw, Trash2 } from 'lucide-react'
import { Body, Button, Pill, TopBar } from '../components/ui'
import { inr, operators } from '../data/mock'
import { useApp, type SavedRecharge } from '../lib/state'

const colorFor = (operator: string) => operators.find((o) => o.name === operator)?.color ?? 'var(--brand)'

export function Saved() {
  const nav = useNavigate()
  const { saved, synced, removeSaved, clearSaved, startDraft } = useApp()

  const again = (s: SavedRecharge) => {
    startDraft({
      service: 'Mobile recharge',
      operator: s.operator,
      color: colorFor(s.operator),
      number: s.number,
      amount: 0,
      commission: 0,
      planLabel: 'Choose a plan',
      method: 'UPI · GPay',
    })
    nav('/plans')
  }

  return (
    <div className="screen">
      <TopBar
        title="Saved recharges"
        right={
          saved.length > 0 ? (
            <button className="link-btn" onClick={clearSaved}>
              Clear
            </button>
          ) : undefined
        }
      />

      <Body>
        <div className="card tint row" style={{ padding: 13, gap: 10 }}>
          <Bookmark size={17} color="var(--brand)" />
          <div className="tiny muted" style={{ lineHeight: 1.55 }}>
            {synced
              ? 'Every recharge you attempt is saved to your Neon database — name, number, operator and plan.'
              : 'Every recharge you attempt is saved on this device — name, number, operator and plan.'}
          </div>
        </div>

        {saved.length === 0 ? (
          <div className="card center" style={{ padding: 28, marginTop: 14 }}>
            <span
              style={{
                width: 54,
                height: 54,
                borderRadius: 18,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto',
              }}
            >
              <Bookmark size={24} />
            </span>
            <div className="h2" style={{ marginTop: 14 }}>
              Nothing saved yet
            </div>
            <p className="small muted" style={{ marginTop: 8, lineHeight: 1.6 }}>
              Start a recharge and it will appear here, even after you refresh the page.
            </p>
            <div className="mt14">
              <Button onClick={() => nav('/recharge')}>Recharge a number</Button>
            </div>
          </div>
        ) : (
          <div className="list mt14">
            {saved.map((s) => (
              <div key={s.id} className="card flat anim" style={{ padding: 14 }}>
                <div className="row" style={{ gap: 11 }}>
                  <span className="avatar-ic" style={{ background: colorFor(s.operator) }}>
                    {s.operator.slice(0, 2).toUpperCase()}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="h3">{s.name}</div>
                    <div className="tiny muted" style={{ marginTop: 2 }}>
                      {s.operator} · {s.number}
                    </div>
                  </div>
                  <Pill status={s.status} />
                </div>

                <div className="divider" style={{ margin: '12px 0' }} />

                <div className="kv" style={{ gap: 7 }}>
                  <div className="kv-row">
                    <span className="k">Plan / service</span>
                    <span className="v" style={{ maxWidth: 190 }}>
                      {s.plan}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Amount</span>
                    <span className="v">{inr(s.amount)}</span>
                  </div>
                  <div className="kv-row">
                    <span className="k">Saved</span>
                    <span className="v" style={{ fontWeight: 500, color: 'var(--muted)' }}>
                      {s.at}
                    </span>
                  </div>
                </div>

                <div className="row mt14" style={{ gap: 8 }}>
                  <Button variant="soft" block={false} onClick={() => again(s)}>
                    <RotateCcw size={14} /> Recharge again
                  </Button>
                  <Button variant="ghost" block={false} onClick={() => removeSaved(s.id)}>
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="center tiny muted mt14" style={{ lineHeight: 1.65 }}>
          {synced ? 'Synced to your Neon database · cached in this browser' : 'Stored in this browser only · never sent to a server'}
        </div>
      </Body>
    </div>
  )
}

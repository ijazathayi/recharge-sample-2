import type { ReactNode } from 'react'
import { ChevronLeft, Home, ReceiptText, Gift, User, Signal, Wifi, BatteryFull } from 'lucide-react'
import { Outlet, useLocation, useNavigate, NavLink } from 'react-router-dom'

/* ---------------- primitives ---------------- */

export function Button({
  children,
  onClick,
  variant = 'primary',
  block = true,
  disabled,
  lg,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'soft' | 'ghost' | 'ruby'
  block?: boolean
  disabled?: boolean
  lg?: boolean
  type?: 'button' | 'submit'
}) {
  const cls = ['btn', `btn-${variant}`, block && 'btn-block', lg && 'btn-lg'].filter(Boolean).join(' ')
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function TopBar({
  title,
  back = true,
  right,
}: {
  title?: string
  back?: boolean
  right?: ReactNode
}) {
  const nav = useNavigate()
  return (
    <div className="topbar">
      {back ? (
        <button className="icon-btn" aria-label="Back" onClick={() => nav(-1)}>
          <ChevronLeft size={19} />
        </button>
      ) : (
        <span style={{ width: 38 }} />
      )}
      <div className="topbar-title">{title}</div>
      <div className="topbar-right">{right}</div>
    </div>
  )
}

export function Body({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="screen-body" style={style}>
      {children}
    </div>
  )
}

export function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="section-title">
      <div className="h2">{title}</div>
      {action && (
        <button className="link-btn" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  )
}

export function Pill({ status }: { status: 'SUCCESS' | 'FAILED' | 'PENDING' }) {
  const label = status === 'SUCCESS' ? 'Success' : status === 'FAILED' ? 'Failed' : 'Pending'
  return <span className={`pill ${status.toLowerCase()}`}>{label}</span>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  )
}

export function StatusBar({ dark }: { dark: boolean }) {
  return (
    <div className={`statusbar ${dark ? 'on-dark' : ''}`}>
      <span>9:41</span>
      <span className="sb-right">
        <Signal size={13} strokeWidth={2.6} />
        <Wifi size={13} strokeWidth={2.6} />
        <BatteryFull size={16} strokeWidth={2.2} />
      </span>
    </div>
  )
}

/* ---------------- bottom navigation ---------------- */

const tabs = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/history', label: 'History', icon: ReceiptText },
  { to: '/offers', label: 'Offers', icon: Gift },
  { to: '/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  return (
    <nav className="tabbar">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} className={({ isActive }) => `tab ${isActive ? 'on' : ''}`}>
          {({ isActive }) => (
            <>
              <t.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span>{t.label}</span>
              <span className="dot" />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

/* ---------------- phone frame layout ---------------- */

export function PhoneLayout() {
  const { pathname } = useLocation()
  const isTab = tabs.some((t) => t.to === pathname)
  const dark = pathname === '/'
  return (
    <div className="app-shell">
      <aside className="shell-aside">
        <div className="brand-word">
          Re<span>charge</span>
        </div>
        <p>
          Indian mobile recharge &amp; bill payments. This is a clickable <b>frontend prototype</b> — every
          screen runs on mock data, no live API or payment gateway is connected.
        </p>
        <ul>
          <li>Onboarding · mobile + password login</li>
          <li>Operator &amp; circle detection</li>
          <li>Plans · payment · receipt</li>
          <li>Bill payments · offers · support</li>
          <li>Admin console at /admin</li>
        </ul>
      </aside>

      <div className="device">
        <StatusBar dark={dark} />
        <div className="device-screen">
          <Outlet />
          {isTab && <BottomNav />}
        </div>
      </div>
    </div>
  )
}

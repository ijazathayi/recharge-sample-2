import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { seedTxns, type Txn, type TxnStatus } from '../data/mock'
import { deleteAllSaved, deleteSaved, fetchSaved, normalizePhone, pushSaved } from './remote'

export type Draft = {
  service: string
  operator: string
  color: string
  number: string
  amount: number
  commission: number
  planLabel: string
  method: string
  cashback?: number
}

export type User = { name: string; phone: string; email: string }

export type SavedRecharge = {
  id: string
  name: string
  number: string
  operator: string
  plan: string
  amount: number
  status: TxnStatus
  at: string
}

type AppCtx = {
  theme: 'light' | 'dark'
  toggleTheme: () => void
  user: User
  signedIn: boolean
  signIn: (phone: string, name: string) => void
  signOut: () => void
  txns: Txn[]
  saved: SavedRecharge[]
  /** True when the API is serving reads/writes from Neon, false when only this browser is used. */
  synced: boolean
  removeSaved: (id: string) => void
  clearSaved: () => void
  draft: Draft | null
  lastTxn: Txn | null
  startDraft: (d: Draft) => void
  completeDraft: (status: TxnStatus) => void
  clearLastTxn: () => void
}

const Ctx = createContext<AppCtx | null>(null)

const defaultUser: User = {
  name: 'Rahul Sharma',
  phone: '+91 98765 43210',
  email: 'rahul.sharma@gmail.com',
}

const readTheme = (): 'light' | 'dark' => {
  try {
    const stored = localStorage.getItem('rc-theme')
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    /* storage may be blocked */
  }
  return 'light'
}

const readUser = (): User => {
  try {
    const raw = localStorage.getItem('rc-user')
    if (raw) {
      const p = JSON.parse(raw) as Partial<User>
      if (p && typeof p.phone === 'string' && p.phone) {
        return {
          name: p.name || defaultUser.name,
          phone: p.phone,
          email: p.email || defaultUser.email,
        }
      }
    }
  } catch {
    /* ignore malformed storage */
  }
  return defaultUser
}

const readSignedIn = (): boolean => {
  try {
    return localStorage.getItem('rc-auth') === '1'
  } catch {
    return false
  }
}

const readSaved = (): SavedRecharge[] => {
  try {
    const raw = localStorage.getItem('rc-saved')
    const list = raw ? (JSON.parse(raw) as SavedRecharge[]) : []
    return Array.isArray(list) ? list.filter((s) => s && typeof s.id === 'string') : []
  } catch {
    return []
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme)
  const [user, setUser] = useState<User>(readUser)
  const [signedIn, setSignedIn] = useState<boolean>(readSignedIn)
  const [txns, setTxns] = useState<Txn[]>(seedTxns)
  const [saved, setSaved] = useState<SavedRecharge[]>(readSaved)
  const [synced, setSynced] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [lastTxn, setLastTxn] = useState<Txn | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('rc-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem('rc-user', JSON.stringify(user))
    } catch {
      /* ignore */
    }
  }, [user])

  useEffect(() => {
    try {
      localStorage.setItem('rc-auth', signedIn ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [signedIn])

  useEffect(() => {
    try {
      localStorage.setItem('rc-saved', JSON.stringify(saved))
    } catch {
      /* ignore */
    }
  }, [saved])

  // Hydrate from Neon once per signed-in phone; the localStorage copy stays as a cache
  // and keeps the app usable when the API is not there (vite dev, no DATABASE_URL).
  useEffect(() => {
    if (!signedIn) {
      setSynced(false)
      return
    }
    const phone = normalizePhone(user.phone)
    if (!phone) return
    let alive = true
    void fetchSaved(phone).then((rows) => {
      if (!alive || rows === null) return
      setSaved(rows)
      setSynced(true)
    })
    return () => {
      alive = false
    }
  }, [signedIn, user.phone])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), [])

  const signIn = useCallback((phone: string, name: string) => {
    const digits = phone.replace(/\D/g, '').slice(-10)
    const clean = name.trim() || defaultUser.name
    setUser({
      name: clean,
      phone: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
      email: `${clean.split(' ')[0].toLowerCase() || 'user'}@gmail.com`,
    })
    setSignedIn(true)
  }, [])

  const signOut = useCallback(() => {
    setSignedIn(false)
    setDraft(null)
    setLastTxn(null)
    try {
      localStorage.removeItem('rc-auth')
    } catch {
      /* ignore */
    }
  }, [])

  const startDraft = useCallback((d: Draft) => {
    // A new draft begins a new payment attempt: drop the previous receipt so the
    // processing screen can never navigate to an older transaction's result.
    setDraft(d)
    setLastTxn(null)
  }, [])

  const completeDraft = useCallback(
    (status: TxnStatus) => {
      if (!draft) return
      const txn: Txn = {
        id: 'RC' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        providerId: 'PRV-' + Math.floor(1000000 + Math.random() * 8999999),
        service: draft.service,
        operator: draft.operator,
        color: draft.color,
        number: draft.number,
        amount: draft.amount,
        commission: status === 'SUCCESS' ? draft.commission : 0,
        status,
        method: draft.method,
        at: 'Just now',
        note:
          status === 'FAILED'
            ? 'Operator declined the request. Refund initiated to the source account.'
            : status === 'PENDING'
              ? 'Payment captured. Awaiting operator confirmation.'
              : undefined,
      }
      setTxns((prev) => [txn, ...prev])
      const record: SavedRecharge = {
        id: txn.id,
        name: user.name,
        number: txn.number,
        operator: txn.operator,
        plan: draft.planLabel,
        amount: txn.amount,
        status,
        at: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      }
      setSaved((prev) => [record, ...prev].slice(0, 50))
      if (synced) void pushSaved(normalizePhone(user.phone), record)
      setLastTxn(txn)
      setDraft(null)
    },
    [draft, user.name, synced, user.phone],
  )

  const clearLastTxn = useCallback(() => setLastTxn(null), [])
  const removeSaved = useCallback(
    (id: string) => {
      setSaved((prev) => prev.filter((s) => s.id !== id))
      if (synced) void deleteSaved(normalizePhone(user.phone), id)
    },
    [synced, user.phone],
  )

  const clearSaved = useCallback(() => {
    setSaved([])
    if (synced) void deleteAllSaved(normalizePhone(user.phone))
  }, [synced, user.phone])

  const value = useMemo<AppCtx>(
    () => ({
      theme,
      toggleTheme,
      user,
      signedIn,
      signIn,
      signOut,
      txns,
      saved,
      synced,
      removeSaved,
      clearSaved,
      draft,
      lastTxn,
      startDraft,
      completeDraft,
      clearLastTxn,
    }),
    [
      theme,
      toggleTheme,
      user,
      signedIn,
      signIn,
      signOut,
      txns,
      saved,
      synced,
      removeSaved,
      clearSaved,
      draft,
      lastTxn,
      startDraft,
      completeDraft,
      clearLastTxn,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

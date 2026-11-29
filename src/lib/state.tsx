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
import { ApiError, api, formatPhone, type SavedRecharge, type User, type Wallet } from './api'

export type { SavedRecharge, User, Wallet, WalletTxn } from './api'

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

type AppCtx = {
  theme: 'light' | 'dark'
  toggleTheme: () => void
  user: User
  signedIn: boolean
  /** False until the session check against the server finishes. */
  ready: boolean
  signUp: (input: { phone: string; password: string; name: string; email: string }) => Promise<void>
  signIn: (phone: string, password: string) => Promise<void>
  forgotPassword: (phone: string) => Promise<string>
  signOut: () => Promise<void>
  wallet: Wallet
  topUp: (amount: number) => Promise<void>
  refreshWallet: () => Promise<void>
  saved: SavedRecharge[]
  removeSaved: (id: string) => void
  clearSaved: () => void
  txns: Txn[]
  draft: Draft | null
  lastTxn: Txn | null
  startDraft: (d: Draft) => void
  completeDraft: (status: TxnStatus) => Promise<void>
  clearLastTxn: () => void
}

const Ctx = createContext<AppCtx | null>(null)

const emptyUser: User = { id: '', name: '', phone: '', email: '', isAdmin: false, memberSince: '' }
const emptyWallet: Wallet = { balance: 0, txns: [] }

/** The cashback rule the confirm screen promises: ₹10 off any payment of ₹299+. */
export const cashbackFor = (amount: number) => (amount >= 299 ? 10 : 0)

// The in-progress recharge survives a refresh or a trip to the wallet tab,
// so an under-funded payment never loses the number and plan already chosen.
const DRAFT_KEY = 'rc-draft'

const readDraft = (): Draft | null => {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

const saveDraft = (draft: Draft | null) => {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    else sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    /* storage may be blocked */
  }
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme)
  const [user, setUser] = useState<User>(emptyUser)
  const [signedIn, setSignedIn] = useState(false)
  const [ready, setReady] = useState(false)
  const [wallet, setWallet] = useState<Wallet>(emptyWallet)
  const [txns, setTxns] = useState<Txn[]>(seedTxns)
  const [saved, setSaved] = useState<SavedRecharge[]>([])
  const [draft, setDraft] = useState<Draft | null>(readDraft)
  const [lastTxn, setLastTxn] = useState<Txn | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('rc-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  // Restore the session from the httpOnly cookie on load.
  useEffect(() => {
    let alive = true
    api
      .me()
      .then((data) => {
        if (!alive) return
        setUser(data.user)
        setWallet(data.wallet)
        setSignedIn(true)
      })
      .catch(() => {
        /* 401 simply means signed out */
      })
      .finally(() => {
        if (alive) setReady(true)
      })
    return () => {
      alive = false
    }
  }, [])

  const loadSaved = useCallback(async () => {
    try {
      const data = await api.saved.list()
      setSaved(data.records)
    } catch {
      /* keep whatever we have */
    }
  }, [])

  useEffect(() => {
    if (signedIn) void loadSaved()
    else setSaved([])
  }, [signedIn, loadSaved])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), [])

  const adopt = useCallback((data: { user: User; wallet: Wallet }) => {
    setUser(data.user)
    setWallet(data.wallet)
    setSignedIn(true)
    setDraft(null)
    saveDraft(null)
    setLastTxn(null)
  }, [])

  const signUp = useCallback(
    async (input: { phone: string; password: string; name: string; email: string }) => {
      adopt(await api.register(input))
    },
    [adopt],
  )

  const signIn = useCallback(
    async (phone: string, password: string) => {
      adopt(await api.login(phone, password))
    },
    [adopt],
  )

  const forgotPassword = useCallback(async (phone: string) => {
    const data = await api.forgotPassword(phone)
    return data.temporaryPassword
  }, [])

  const signOut = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      /* clear locally regardless */
    }
    setSignedIn(false)
    setUser(emptyUser)
    setWallet(emptyWallet)
    setSaved([])
    setDraft(null)
    saveDraft(null)
    setLastTxn(null)
  }, [])

  const refreshWallet = useCallback(async () => {
    try {
      setWallet(await api.wallet.get())
    } catch {
      /* keep the last known balance */
    }
  }, [])

  const topUp = useCallback(async (amount: number) => {
    const data = await api.wallet.topUp(amount)
    setWallet(data.wallet)
  }, [])

  const startDraft = useCallback((d: Draft) => {
    // A new draft begins a new payment attempt: drop the previous receipt so the
    // processing screen can never navigate to an older transaction's result.
    setDraft(d)
    saveDraft(d)
    setLastTxn(null)
  }, [])

  const completeDraft = useCallback(
    async (status: TxnStatus) => {
      if (!draft) return

      const id = 'RC' + Math.random().toString(36).slice(2, 8).toUpperCase()
      let finalStatus = status
      let insufficient = false
      let note =
        status === 'FAILED'
          ? 'Operator declined the request. Nothing was debited from your wallet.'
          : status === 'PENDING'
            ? `Captured from your wallet balance. Awaiting operator confirmation.`
            : undefined

      // Recharges are funded only by topped-up wallet cash. The server debits
      // with a conditional UPDATE, so a stale balance in the browser can never
      // spend money the account does not have — it answers 402 instead.
      // Cashback is a discount on this payment, not a later wallet credit, so
      // the debit is the plan amount minus the cashback promised on confirm.
      const cashback = draft.cashback ?? cashbackFor(draft.amount)
      const payable = Math.max(0, draft.amount - cashback)

      if (status !== 'FAILED') {
        try {
          const paid = await api.wallet.pay(payable, id, `${draft.service} · ${draft.number}`)
          setWallet(paid.wallet)
        } catch (err) {
          finalStatus = 'FAILED'
          insufficient = err instanceof ApiError && err.status === 402
          note = insufficient
            ? 'Not enough wallet balance for this recharge. Add money and try again — nothing was debited.'
            : 'The wallet payment could not be completed. Nothing was debited.'
          void refreshWallet()
        }
      }

      const txn: Txn = {
        id,
        providerId: 'PRV-' + Math.floor(1000000 + Math.random() * 8999999),
        service: draft.service,
        operator: draft.operator,
        color: draft.color,
        number: draft.number,
        amount: draft.amount,
        commission: finalStatus === 'SUCCESS' ? draft.commission : 0,
        status: finalStatus,
        method: 'Recharge Wallet',
        at: 'Just now',
        note,
        reason: insufficient ? 'insufficient' : undefined,
        cashback: finalStatus === 'FAILED' ? 0 : cashback,
      }

      const record: SavedRecharge = {
        id: txn.id,
        name: user.name || 'Recharge user',
        number: txn.number,
        operator: txn.operator,
        plan: draft.planLabel,
        amount: txn.amount,
        status: finalStatus,
        at: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      }

      setTxns((prev) => [txn, ...prev])
      setSaved((prev) => [record, ...prev].slice(0, 50))
      void api.saved.add(record).catch(() => undefined)

      setLastTxn(txn)
      setDraft(null)
      saveDraft(null)
    },
    [draft, user.name, refreshWallet],
  )

  const clearLastTxn = useCallback(() => setLastTxn(null), [])

  const removeSaved = useCallback((id: string) => {
    setSaved((prev) => prev.filter((s) => s.id !== id))
    void api.saved.remove(id).catch(() => undefined)
  }, [])

  const clearSaved = useCallback(() => {
    setSaved([])
    void api.saved.clear().catch(() => undefined)
  }, [])

  const value = useMemo<AppCtx>(
    () => ({
      theme,
      toggleTheme,
      user,
      signedIn,
      ready,
      signUp,
      signIn,
      forgotPassword,
      signOut,
      wallet,
      topUp,
      refreshWallet,
      txns,
      saved,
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
      ready,
      signUp,
      signIn,
      forgotPassword,
      signOut,
      wallet,
      topUp,
      refreshWallet,
      txns,
      saved,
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

export { formatPhone }

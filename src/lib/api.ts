export type User = {
  id: string
  name: string
  phone: string
  email: string
  /** Decided by the server from ADMIN_PHONES; never trusted from the browser. */
  isAdmin: boolean
  memberSince: string
}

export type WalletTxn = {
  id: string
  kind: 'topup' | 'debit' | 'refund'
  amount: number
  balanceAfter: number
  note: string
  ref: string
  at: string
}

export type Wallet = { balance: number; txns: WalletTxn[] }

export type SavedRecharge = {
  id: string
  name: string
  number: string
  operator: string
  plan: string
  amount: number
  status: 'SUCCESS' | 'FAILED' | 'PENDING'
  at: string
}

export type ForgotResponse = { ok: true; temporaryPassword: string }

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const jsonInit = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { credentials: 'same-origin', ...init })
  } catch {
    throw new ApiError('Network error — check your connection and try again.', 0)
  }

  const text = await res.text()
  let data: unknown = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw new ApiError('The server returned an unexpected response.', res.status)
  }

  if (!res.ok) {
    const message = (data as { error?: string }).error || 'Something went wrong. Try again.'
    throw new ApiError(message, res.status)
  }
  return data as T
}

/** 9876543210 -> "+91 98765 43210" */
export const formatPhone = (digits: string) => {
  const d = digits.replace(/\D/g, '').slice(-10)
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : `+91 ${d}`
}

export const api = {
  register: (input: { phone: string; password: string; name: string; email: string }) =>
    call<{ user: User; wallet: Wallet }>('/api/auth/register', jsonInit(input)),
  login: (phone: string, password: string) =>
    call<{ user: User; wallet: Wallet }>('/api/auth/login', jsonInit({ phone, password })),
  forgotPassword: (phone: string) => call<ForgotResponse>('/api/auth/forgot-password', jsonInit({ phone })),
  me: () => call<{ user: User; wallet: Wallet }>('/api/auth/me'),
  logout: () => call<{ ok: true }>('/api/auth/logout', { method: 'POST' }),

  saved: {
    list: () => call<{ records: SavedRecharge[] }>('/api/recharges'),
    add: (record: SavedRecharge) => call<{ ok: true }>('/api/recharges', jsonInit({ record })),
    remove: (id: string) =>
      call<{ ok: true }>(`/api/recharges?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
    clear: () => call<{ ok: true }>('/api/recharges?all=1', { method: 'DELETE' }),
  },

  wallet: {
    get: () => call<Wallet>('/api/wallet'),
    topUp: (amount: number) => call<{ ok: true; wallet: Wallet }>('/api/wallet/topup', jsonInit({ amount })),
    pay: (amount: number, refId: string, note: string) =>
      call<{ ok: true; wallet: Wallet }>('/api/wallet/pay', jsonInit({ amount, refId, note })),
  },
}

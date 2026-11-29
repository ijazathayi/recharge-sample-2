import type { SavedRecharge } from './state'

const ENDPOINT = '/api/recharges'

export const normalizePhone = (phone: string) => phone.replace(/\D/g, '').slice(-10)

async function request(url: string, init?: RequestInit): Promise<unknown | null> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return null
    return (await res.json()) as unknown
  } catch {
    // Offline, or running `npm run dev` where /api does not exist.
    return null
  }
}

/** Latest saved attempts for a phone, or null when the API is unavailable. */
export async function fetchSaved(phone: string): Promise<SavedRecharge[] | null> {
  const data = await request(`${ENDPOINT}?phone=${encodeURIComponent(phone)}`)
  if (!data || typeof data !== 'object') return null
  const records = (data as { records?: unknown }).records
  if (!Array.isArray(records)) return null
  return records.filter((r): r is SavedRecharge => !!r && typeof (r as SavedRecharge).id === 'string')
}

export async function pushSaved(phone: string, record: SavedRecharge): Promise<boolean> {
  const data = await request(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, record }),
  })
  return data !== null
}

export async function deleteSaved(phone: string, id: string): Promise<boolean> {
  const data = await request(
    `${ENDPOINT}?phone=${encodeURIComponent(phone)}&id=${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  )
  return data !== null
}

export async function deleteAllSaved(phone: string): Promise<boolean> {
  const data = await request(`${ENDPOINT}?phone=${encodeURIComponent(phone)}&all=1`, {
    method: 'DELETE',
  })
  return data !== null
}

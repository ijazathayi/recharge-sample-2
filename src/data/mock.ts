/* ------------------------------------------------------------------
   Mock data for the UI prototype.
   Everything here stands in for a real API response. Commission rates
   are placeholder configuration values, not promises from any provider.
------------------------------------------------------------------- */

export type TxnStatus = 'SUCCESS' | 'FAILED' | 'PENDING'

export type Txn = {
  id: string
  providerId: string
  service: string
  operator: string
  color: string
  number: string
  amount: number
  commission: number
  status: TxnStatus
  method: string
  at: string
  note?: string
  /** Set when the wallet had less money than the payment needed. */
  reason?: 'insufficient'
  /** Rupees taken off the wallet debit for this payment. 0 when none applied. */
  cashback?: number
}

export type Plan = {
  id: string
  price: number
  validity: string
  data: string
  desc: string
  category: 'Popular' | 'Unlimited' | 'Data' | 'Talktime'
  tag?: string
}

export type Operator = {
  id: string
  name: string
  short: string
  color: string
  commission: number
}

export const operators: Operator[] = [
  { id: 'jio', name: 'Jio', short: 'Jio', color: '#0f3d91', commission: 2.8 },
  { id: 'airtel', name: 'Airtel', short: 'Airtel', color: '#e4002b', commission: 2.5 },
  { id: 'vi', name: 'Vi', short: 'Vi', color: '#8b1a8f', commission: 3.2 },
  { id: 'bsnl', name: 'BSNL', short: 'BSNL', color: '#0a6ab5', commission: 4.1 },
]

export const circles = [
  'Delhi NCR',
  'Mumbai',
  'Maharashtra & Goa',
  'Karnataka',
  'Tamil Nadu & Chennai',
  'Gujarat',
  'Uttar Pradesh (East)',
  'Uttar Pradesh (West)',
  'West Bengal & Kolkata',
  'Rajasthan',
  'Andhra Pradesh',
  'Kerala',
  'Punjab',
  'Haryana',
  'Bihar & Jharkhand',
  'Madhya Pradesh & Chhattisgarh',
  'Odisha',
  'Assam',
  'North East',
  'Himachal Pradesh',
  'Jammu & Kashmir',
]

const planTemplate: Omit<Plan, 'id'>[] = [
  { price: 199, validity: '28 days', data: '1 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Unlimited' },
  { price: 239, validity: '28 days', data: '1.5 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Popular', tag: 'Best value' },
  { price: 299, validity: '28 days', data: '2 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Popular', tag: 'Most popular' },
  { price: 349, validity: '28 days', data: '2.5 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Unlimited' },
  { price: 449, validity: '56 days', data: '2 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Unlimited' },
  { price: 719, validity: '84 days', data: '2 GB/day', desc: 'Unlimited calls · 100 SMS/day', category: 'Unlimited', tag: 'Longest validity' },
  { price: 19, validity: 'Active plan', data: '1 GB', desc: 'Data add-on', category: 'Data' },
  { price: 29, validity: 'Active plan', data: '2.5 GB', desc: 'Data add-on', category: 'Data' },
  { price: 61, validity: 'Active plan', data: '6 GB', desc: 'Data add-on', category: 'Data' },
  { price: 151, validity: 'Active plan', data: '50 GB', desc: 'Data add-on · 30 days', category: 'Data' },
  { price: 10, validity: '—', data: '₹7.47 talktime', desc: 'Talktime top-up', category: 'Talktime' },
  { price: 50, validity: '—', data: '₹39.37 talktime', desc: 'Talktime top-up', category: 'Talktime' },
  { price: 100, validity: '—', data: '₹81.75 talktime', desc: 'Talktime top-up', category: 'Talktime' },
]

export const plans: Plan[] = planTemplate.map((p, i) => ({ ...p, id: `p${i + 1}` }))

export const dthOperators = [
  { id: 'tata', name: 'Tata Play', color: '#1c4fd8' },
  { id: 'adtv', name: 'Airtel Digital TV', color: '#e4002b' },
  { id: 'dish', name: 'Dish TV', color: '#e2231a' },
  { id: 'sun', name: 'Sun Direct', color: '#f26522' },
  { id: 'd2h', name: 'd2h', color: '#7d2f8e' },
]

export type BillService = 'electricity' | 'water' | 'gas' | 'broadband' | 'dth'

export const billServices: Record<
  BillService,
  { title: string; label: string; placeholder: string; billers: string[] }
> = {
  electricity: {
    title: 'Electricity',
    label: 'Consumer number',
    placeholder: 'Enter consumer / K number',
    billers: ['BSES Rajdhani', 'Adani Electricity Mumbai', 'BESCOM', 'Tata Power Delhi', 'MSEDCL'],
  },
  water: {
    title: 'Water',
    label: 'Connection number',
    placeholder: 'Enter water connection number',
    billers: ['Delhi Jal Board', 'BWSSB Bengaluru', 'Hyderabad Water Board', 'Pune Municipal Water'],
  },
  gas: {
    title: 'Piped Gas',
    label: 'Customer number',
    placeholder: 'Enter customer number',
    billers: ['Mahanagar Gas', 'Indraprastha Gas', 'Adani Total Gas', 'Gujarat Gas'],
  },
  broadband: {
    title: 'Broadband',
    label: 'Account ID',
    placeholder: 'Enter broadband account ID',
    billers: ['JioFiber', 'Airtel Xstream', 'ACT Fibernet', 'Hathway', 'Excitel'],
  },
  dth: {
    title: 'DTH',
    label: 'Subscriber / VC number',
    placeholder: 'Enter subscriber ID',
    billers: ['Tata Play', 'Airtel Digital TV', 'Dish TV', 'Sun Direct', 'd2h'],
  },
}

export const seedTxns: Txn[] = [
  { id: 'RC8F2A41', providerId: 'PRV-9931820', service: 'Mobile recharge', operator: 'Jio', color: '#0f3d91', number: '98765 43210', amount: 299, commission: 8.37, status: 'SUCCESS', method: 'UPI · GPay', at: 'Today, 11:42 AM' },
  { id: 'RC7C11B9', providerId: 'PRV-9931744', service: 'Electricity', operator: 'BSES Rajdhani', color: '#0d9488', number: '1002948871', amount: 1240, commission: 6.2, status: 'SUCCESS', method: 'UPI · PhonePe', at: 'Today, 9:05 AM' },
  { id: 'RC6D09E2', providerId: 'PRV-9931601', service: 'Mobile recharge', operator: 'Airtel', color: '#e4002b', number: '98110 22334', amount: 349, commission: 8.73, status: 'PENDING', method: 'UPI · Paytm', at: 'Yesterday, 7:18 PM', note: 'Payment captured. Waiting for operator confirmation.' },
  { id: 'RC5B77C0', providerId: 'PRV-9931488', service: 'DTH', operator: 'Tata Play', color: '#1c4fd8', number: '1029384756', amount: 450, commission: 11.25, status: 'SUCCESS', method: 'Card · HDFC', at: '26 Nov, 3:02 PM' },
  { id: 'RC4A22D7', providerId: 'PRV-9931401', service: 'Mobile recharge', operator: 'Vi', color: '#8b1a8f', number: '96001 55221', amount: 239, commission: 7.65, status: 'FAILED', method: 'UPI · GPay', at: '25 Nov, 6:47 PM', note: 'Operator declined: plan not available for this circle. Refund initiated.' },
  { id: 'RC3E90B3', providerId: 'PRV-9931290', service: 'Broadband', operator: 'ACT Fibernet', color: '#0ea5a4', number: 'ACT-884210', amount: 899, commission: 4.5, status: 'SUCCESS', method: 'Netbanking · ICICI', at: '23 Nov, 10:11 AM' },
  { id: 'RC2F41A6', providerId: 'PRV-9931188', service: 'Mobile recharge', operator: 'BSNL', color: '#0a6ab5', number: '94400 33219', amount: 199, commission: 8.16, status: 'SUCCESS', method: 'UPI · BHIM', at: '21 Nov, 8:30 PM' },
]

export type Offer = {
  id: string
  title: string
  sub: string
  code: string
  tint: string
  badge: string
}

export const offers: Offer[] = [
  { id: 'o1', title: '5% cashback', sub: 'On all Vi recharges above ₹199', code: 'VICASH5', tint: 'a', badge: 'Mobile' },
  { id: 'o2', title: '₹50 off', sub: 'First electricity bill payment', code: 'FIRSTBILL', tint: 'b', badge: 'Bill pay' },
  { id: 'o3', title: 'Refer & earn ₹75', sub: 'For every friend who recharges', code: 'REFER75', tint: 'c', badge: 'Referral' },
  { id: 'o4', title: 'Weekend deal', sub: '₹20 instant discount on ₹299+', code: 'WEEKEND20', tint: 'd', badge: 'Limited' },
]

export const adminStats = {
  users: 4820,
  txns: 31874,
  success: 30112,
  failed: 1102,
  pending: 660,
  volume: 12849350,
  commission: 312480,
  netRevenue: 214930,
}

export const revenueSeries = [
  { label: 'Jun', value: 28 },
  { label: 'Jul', value: 34 },
  { label: 'Aug', value: 31 },
  { label: 'Sep', value: 42 },
  { label: 'Oct', value: 48 },
  { label: 'Nov', value: 56 },
]

export const adminOperatorRows = [
  { name: 'Jio', rate: 2.8, txns: 11240, volume: 4012500, commission: 112350 },
  { name: 'Airtel', rate: 2.5, txns: 9210, volume: 3384200, commission: 84605 },
  { name: 'Vi', rate: 3.2, txns: 4980, volume: 1622400, commission: 51917 },
  { name: 'BSNL', rate: 4.1, txns: 2140, volume: 680300, commission: 27892 },
  { name: 'DTH & bills', rate: 0.6, txns: 4304, volume: 3149950, commission: 35716 },
]

export const inr = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 === 0 ? 0 : 2 })

export const compact = (n: number) => {
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(2) + ' Cr'
  if (n >= 100000) return '₹' + (n / 100000).toFixed(2) + ' L'
  if (n >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K'
  return '₹' + n
}

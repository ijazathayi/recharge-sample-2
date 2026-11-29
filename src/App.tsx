import { Navigate, Route, Routes } from 'react-router-dom'
import { PhoneLayout } from './components/ui'
import { Login, Onboarding, Splash } from './screens/Auth'
import { Home } from './screens/Home'
import { Confirm, Plans, Processing, Recharge, Result } from './screens/Recharge'
import { Bills } from './screens/Bills'
import { History, Offers, TxnDetail } from './screens/Activity'
import { Profile, Support } from './screens/Account'
import { Saved } from './screens/Saved'
import { WalletScreen } from './screens/Wallet'
import { AdminGate } from './screens/Admin'

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminGate />} />
      <Route element={<PhoneLayout />}>
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/recharge" element={<Recharge />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/processing" element={<Processing />} />
        <Route path="/result" element={<Result />} />
        <Route path="/bills/:type" element={<Bills />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/:id" element={<TxnDetail />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/wallet" element={<WalletScreen />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/support" element={<Support />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  )
}

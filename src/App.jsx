import { Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'
import AppShell from '@/components/layout/AppShell'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import { mainNav, moreNav } from '@/components/layout/nav'
import Dashboard from '@/pages/Dashboard'
import Placeholder from '@/pages/Placeholder'
import Settings from '@/pages/Settings'
import { Login, Register, ForgotPassword, ResetPassword } from '@/pages/auth'

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<ProtectedRoute guest />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            {[...mainNav.slice(1), ...moreNav].filter((n) => n.to !== '/settings').map((n) => (
              <Route key={n.to} path={n.to} element={<Placeholder label={n.label} icon={n.icon} />} />
            ))}
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </ThemeProvider>
  )
}

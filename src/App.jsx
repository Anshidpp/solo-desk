import { Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'
import AppShell from '@/components/layout/AppShell'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import { mainNav, moreNav } from '@/components/layout/nav'
import Dashboard from '@/pages/Dashboard'
import Placeholder from '@/pages/Placeholder'
import Settings from '@/pages/Settings'
import { Login, Register, ForgotPassword, ResetPassword } from '@/pages/auth'
import { Clients, ClientDetail } from '@/pages/clients'
import Leads from '@/pages/leads'
import { Projects, ProjectDetail } from '@/pages/projects'
import Tasks from '@/pages/tasks'

const built = ['/', '/clients', '/leads', '/settings', '/projects', '/tasks']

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
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/:id" element={<ClientDetail />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/settings" element={<Settings />} />
            {[...mainNav, ...moreNav].filter((n) => !built.includes(n.to)).map((n) => (
              <Route key={n.to} path={n.to} element={<Placeholder label={n.label} icon={n.icon} />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </ThemeProvider>
  )
}

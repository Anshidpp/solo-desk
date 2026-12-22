import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import AuthForm from './AuthForm'

const A = ({ to, children }) => <Link to={to} className="flex min-h-11 items-center justify-center underline">{children}</Link>

export function Login() {
  return (
    <AuthForm title="Sign in" action="Sign in" fields={['email', 'password']}
      onSubmit={(v) => supabase.auth.signInWithPassword(v)}>
      <A to="/forgot-password">Forgot password?</A>
      <A to="/register">Create an account</A>
    </AuthForm>
  )
}

export function Register() {
  return (
    <AuthForm title="Create account" action="Sign up" fields={['email', 'password']}
      onSubmit={async (v) => {
        const { error } = await supabase.auth.signUp({ ...v, options: { emailRedirectTo: window.location.origin } })
        return { error, success: 'Check your email to confirm your account.' }
      }}>
      <A to="/login">Back to sign in</A>
    </AuthForm>
  )
}

export function ForgotPassword() {
  return (
    <AuthForm title="Reset password" action="Send reset link" fields={['email']}
      onSubmit={async ({ email }) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
        return { error, success: 'If that account exists, a reset link is on its way.' }
      }}>
      <A to="/login">Back to sign in</A>
    </AuthForm>
  )
}

export function ResetPassword() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  if (loading) return <p className="p-6 text-center">Loading…</p>
  if (!session) return <main className="p-6 text-center">This link is invalid or has expired. <A to="/forgot-password">Request a new one</A></main>
  return (
    <AuthForm title="New password" action="Save password" fields={['password']}
      onSubmit={async ({ password }) => {
        const { error } = await supabase.auth.updateUser({ password })
        if (!error) navigate('/', { replace: true })
        return { error }
      }} />
  )
}

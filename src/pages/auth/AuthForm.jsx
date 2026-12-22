import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Card, Input } from '@/components/ui'

export default function AuthForm({ title, fields, action, onSubmit, children }) {
  const [message, setMessage] = useState(null)
  const rules = {
    email: z.string().trim().email('Enter a valid email'),
    password: z.string().min(8, 'Use at least 8 characters'),
  }
  const schema = z.object(Object.fromEntries(fields.map((f) => [f, rules[f]])))
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  const submit = async (values) => {
    setMessage(null)
    try {
      const { error, success } = await onSubmit(values)
      if (error) setMessage({ error: true, text: error.message })
      else if (success) setMessage({ text: success })
    } catch {
      setMessage({ error: true, text: 'Something went wrong. Check your connection.' })
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <Card className="w-full max-w-sm p-6">
        <p className="text-sm font-bold text-primary-strong">SoloDesk</p>
        <h1 className="mb-4 text-2xl font-semibold">{title}</h1>
        <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
          {fields.map((f) => (
            <label key={f} className="block text-sm capitalize">
              {f}
              <Input type={f} autoComplete={f === 'email' ? 'email' : 'current-password'} {...register(f)} />
              {errors[f] && <span className="text-red-600">{errors[f].message}</span>}
            </label>
          ))}
          {message && <p role="alert" className={message.error ? 'text-sm text-red-600' : 'text-sm text-success'}>{message.text}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : action}</Button>
        </form>
        <div className="mt-3 flex flex-col text-sm">{children}</div>
      </Card>
    </main>
  )
}

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import { Button, Input } from '@/components/ui'

export function Sheet({ title, onClose, children }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center">
      <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:max-w-lg md:rounded-3xl">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 place-items-center"><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

const control = 'min-h-11 w-full rounded-xl border border-border bg-card px-3 text-base'

export function RecordForm({ fields, initial = {}, onSave }) {
  const [failure, setFailure] = useState('')
  const defaults = Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? [f.options?.[0]].flat()[0] ?? '']))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: defaults })

  const submit = async (values) => {
    setFailure('')
    const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v).trim() || null]))
    try {
      await onSave({ ...initial, ...clean })
      if (!initial.id) reset()
    } catch (e) { setFailure(e.message) }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3">
      {fields.map(({ name, label, type = 'text', options, required }) => {
        const props = register(name, {
          validate: (v) => !required || String(v).trim() !== '' || `${label} is required`,
          ...(type === 'number' && { min: { value: 0, message: 'Cannot be negative' } }),
        })
        return (
          <label key={name} className="block text-sm">
            {label}
            {options ? (
              <select className={control} {...props}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o.replace('_', ' ')]; return <option key={v} value={v}>{t}</option> })}</select>
            ) : type === 'textarea' ? (
              <textarea rows={3} className={control} {...props} />
            ) : (
              <Input type={type} step={type === 'number' ? '0.01' : undefined} {...props} />
            )}
            {errors[name] && <span className="text-red-600">{errors[name].message}</span>}
          </label>
        )
      })}
      {failure && <p role="alert" className="text-sm text-red-600">{failure}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}

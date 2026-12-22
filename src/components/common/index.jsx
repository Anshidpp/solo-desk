import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import { Button, Input } from '@/components/ui'

export function Sheet({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const close = () => {
    if (!ref.current.querySelector('[data-dirty]') || window.confirm('Discard unsaved changes?')) onClose()
  }
  return (
    <dialog ref={ref} aria-label={title} className="sheet glass overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); close() }}>
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <button type="button" aria-label="Close" onClick={close} className="grid size-11 place-items-center"><X className="size-5" /></button>
      </div>
      {children}
    </dialog>
  )
}

const control = 'min-h-11 w-full rounded-xl border border-border bg-card px-3 text-base'

export function RecordForm({ fields, initial = {}, onSave, onCancel }) {
  const [failure, setFailure] = useState('')
  const defaults = Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? [f.options?.[0]].flat()[0] ?? '']))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } = useForm({ defaultValues: defaults })

  const submit = async (values) => {
    setFailure('')
    const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v).trim() || null]))
    try {
      await onSave({ ...initial, ...clean })
      if (!initial.id) reset()
    } catch (e) { setFailure(e.message) }
  }

  return (
    <form data-dirty={isDirty || undefined} noValidate onSubmit={handleSubmit(submit)} className="space-y-3">
      {fields.map(({ name, label, type = 'text', options, required, section, placeholder }) => {
        const props = register(name, {
          ...(type === 'email' && { pattern: { value: /^\s*([^\s@]+@[^\s@]+\.[^\s@]+)?\s*$/, message: 'Enter a valid email' } }),
          validate: (v) => !required || String(v).trim() !== '' || `${label} is required`,
          ...(type === 'number' && { min: { value: 0, message: 'Cannot be negative' } }),
        })
        return (
          <label key={name} className="block text-sm">
            {section && <span className="mb-2 mt-3 block border-b border-border pb-1 font-semibold">{section}</span>}
            {label}{required && ' *'}
            {options ? (
              <select className={control} {...props}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o.replace('_', ' ')]; return <option key={v} value={v}>{t}</option> })}</select>
            ) : type === 'textarea' ? (
              <textarea rows={3} className={control} {...props} />
            ) : (
              <Input type={type} step={type === 'number' ? '0.01' : undefined} placeholder={placeholder} {...props} />
            )}
            {errors[name] && <span className="text-red-600">{errors[name].message}</span>}
          </label>
        )
      })}
      {failure && <p role="alert" className="text-sm text-red-600">{failure}</p>}
      <div className="flex gap-2">
        {onCancel && <Button variant="outline" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" className="w-full shrink" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</Button>
      </div>
    </form>
  )
}

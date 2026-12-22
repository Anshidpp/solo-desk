import { format, parseISO } from 'date-fns'

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export const formatINR = (value) => inr.format(Number(value ?? 0))
export const formatDate = (value) => (value ? format(parseISO(value), 'dd/MM/yyyy') : '')

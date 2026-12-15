import { forwardRef, type ButtonHTMLAttributes, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Info, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import type { AppointmentStatus } from '@/lib/types'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'danger'
const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60'
const variants: Record<Variant, string> = {
  primary: 'bg-royal text-white hover:bg-royal-700 focus-visible:outline-royal',
  secondary: 'border border-royal/25 bg-white text-royal hover:border-royal hover:bg-royal-50 focus-visible:outline-royal',
  ghost: 'text-navy hover:bg-mist focus-visible:outline-royal',
  light: 'bg-white text-navy hover:bg-mist focus-visible:outline-white',
  danger: 'bg-emergency text-white hover:bg-emergency-700 focus-visible:outline-emergency',
}
const sizes = { md: 'h-12 px-5 text-[0.95rem]', sm: 'h-10 px-4 text-sm', lg: 'h-14 px-7 text-base' }

export function buttonClass(variant: Variant = 'primary', size: keyof typeof sizes = 'md', className?: string) {
  return clsx(base, variants[variant], sizes[size], className)
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes; loading?: boolean }>(
  ({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }, ref) => (
    <button ref={ref} className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  ),
)

export function ButtonLink({ variant = 'primary', size = 'md', className, ...rest }: LinkProps & { variant?: Variant; size?: keyof typeof sizes }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={clsx('mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-royal', className)}>{children}</p>
}

export function SectionHeading({ eyebrow, title, intro, align = 'left', className }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; align?: 'left' | 'center'; className?: string }) {
  return (
    <div className={clsx('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="font-display text-3xl font-bold tracking-tight text-navy md:text-[2.5rem] md:leading-[1.15]">{title}</h2>
      {intro && <p className="mt-4 text-lg text-slate">{intro}</p>}
    </div>
  )
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={clsx('h-full', className)} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={clsx('inline-flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200', className)}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> <span>{children}</span>
    </p>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-2xl border border-slate-200/70 bg-white shadow-card', className)}>{children}</div>
}

// ---------- Form fields ----------
const inputBase = 'block w-full rounded-xl border border-slate-300 bg-white px-4 text-ink placeholder:text-slate-400 transition focus:border-royal focus:outline-none focus:ring-4 focus:ring-royal/15 aria-[invalid=true]:border-emergency aria-[invalid=true]:ring-emergency/10'

export function Field({ label, error, hint, htmlFor, required, children }: { label: string; error?: string; hint?: string; htmlFor: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[0.95rem] font-semibold text-navy">
        {label}{required && <span className="text-emergency" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-sm text-slate">{hint}</p>}
      {error && <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-sm font-medium text-emergency">{error}</p>}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) =>
  <input ref={ref} className={clsx(inputBase, 'h-12', className)} {...p} />)
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) =>
  <textarea ref={ref} className={clsx(inputBase, 'min-h-[132px] py-3', className)} {...p} />)
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...p }, ref) =>
  <select ref={ref} className={clsx(inputBase, 'h-12 pr-10', className)} {...p} />)

export function FormAlert({ kind = 'error', children }: { kind?: 'error' | 'success'; children: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={clsx('rounded-xl px-4 py-3 text-[0.95rem] font-medium',
      kind === 'error' ? 'bg-emergency-50 text-emergency-700 ring-1 ring-emergency/20' : 'bg-green-50 text-green-800 ring-1 ring-green-200')}>
      {children}
    </div>
  )
}

const statusStyles: Record<AppointmentStatus, string> = {
  PENDING_PAYMENT: 'bg-orange-50 text-orange-800 ring-orange-200',
  PENDING: 'bg-amber-50 text-amber-800 ring-amber-200',
  CONFIRMED: 'bg-royal-50 text-royal ring-royal/20',
  COMPLETED: 'bg-green-50 text-green-800 ring-green-200',
  CANCELLED: 'bg-slate-100 text-slate-600 ring-slate-200',
}
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const label = status === 'PENDING_PAYMENT' ? 'Awaiting payment' : status.charAt(0) + status.slice(1).toLowerCase()
  return <span className={clsx('inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1', statusStyles[status])}>{label}</span>
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <div className="flex items-center gap-3 py-10 text-slate" role="status"><Loader2 className="h-5 w-5 animate-spin" aria-hidden />{label}…</div>
}

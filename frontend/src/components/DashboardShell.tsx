import type { ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth'

export function DashboardShell({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  return (
    <div className="min-h-[70vh]">
      <div className="border-b border-slate-200 bg-white">
        <div className="container flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-royal">{user?.role === 'RECEPTIONIST' ? 'Front desk' : user?.role?.toLowerCase()}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-navy">{title}</h1>
            {subtitle && <p className="mt-1 text-slate">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {actions}
            <button onClick={async () => { await logout(); nav('/') }} className="inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold text-slate ring-1 ring-slate-200 hover:bg-mist hover:text-navy">
              <LogOut className="h-4 w-4" aria-hidden />Sign out
            </button>
          </div>
        </div>
      </div>
      <div className="container py-10">{children}</div>
    </div>
  )
}

export function StatTile({ label, value, tone = 'default' }: { label: string; value: number | string; tone?: 'default' | 'warn' | 'good' | 'muted' }) {
  const tones = { default: 'text-navy', warn: 'text-amber-700', good: 'text-green-700', muted: 'text-slate' }
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
      <p className="text-sm text-slate">{label}</p>
      <p className={`mt-1 font-display text-3xl font-extrabold ${tones[tone]}`}>{value}</p>
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
      <p className="font-display text-lg font-bold text-navy">{title}</p>
      {children && <div className="mt-2 text-slate">{children}</div>}
    </div>
  )
}

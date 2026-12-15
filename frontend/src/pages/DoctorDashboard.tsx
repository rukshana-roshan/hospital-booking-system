import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { Check, CheckCheck, X, Phone, Mail } from 'lucide-react'
import { DashboardShell, EmptyState, StatTile } from '@/components/DashboardShell'
import { StatusBadge, Spinner, FormAlert } from '@/components/ui'
import { api, confirmAction } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fmtTime } from '@/hooks/useDoctors'
import { todayIso, telHref } from '@/lib/config'
import type { Appointment, AppointmentStatus } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function DoctorDashboard() {
  useDocumentTitle('Doctor Dashboard')
  const { user } = useAuth()
  const qc = useQueryClient()
  const [view, setView] = useState<'today' | 'upcoming' | 'past'>('today')
  const q = useQuery({ queryKey: ['doctor-appointments'], queryFn: () => api<Appointment[]>('/api/doctor/appointments'), refetchInterval: 60_000 })
  const update = useMutation({
    mutationFn: ({ id, status }: { id: number; status: AppointmentStatus }) => api<Appointment>(`/api/doctor/appointments/${id}/status`, { method: 'PATCH', json: { status } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctor-appointments'] }),
  })
  const t = todayIso()
  const all = q.data ?? []
  const todays = all.filter((a) => a.date === t && a.status !== 'CANCELLED')
  const lists = {
    today: todays,
    upcoming: all.filter((a) => a.date > t && a.status !== 'CANCELLED'),
    past: all.filter((a) => a.date < t || a.status === 'CANCELLED').reverse(),
  }
  const shown = lists[view]
  return (
    <DashboardShell title={user?.fullName ?? 'Doctor'} subtitle={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
      <div className="grid gap-4 sm:grid-cols-4">
        <StatTile label="Today’s patients" value={todays.length} />
        <StatTile label="Awaiting confirmation" value={all.filter((a) => a.status === 'PENDING').length} tone="warn" />
        <StatTile label="Upcoming" value={lists.upcoming.length} />
        <StatTile label="Completed today" value={todays.filter((a) => a.status === 'COMPLETED').length} tone="good" />
      </div>
      <div role="tablist" aria-label="Appointments" className="mt-10 inline-flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {(['today', 'upcoming', 'past'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
            className={clsx('h-10 rounded-lg px-4 text-sm font-semibold capitalize', view === v ? 'bg-royal text-white' : 'text-navy hover:bg-mist')}>{v} ({lists[v].length})</button>
        ))}
      </div>
      {q.isLoading && <Spinner />}
      {q.isError && <div className="mt-6"><FormAlert>{(q.error as Error).message}</FormAlert></div>}
      {update.isError && <div className="mt-6"><FormAlert>{(update.error as Error).message}</FormAlert></div>}
      <div className="mt-6 space-y-3">
        {q.data && shown.length === 0 && <EmptyState title="No appointments here" />}
        {shown.map((a) => (
          <article key={a.id} className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 md:grid-cols-[120px_1fr_auto] md:items-center">
            <div>
              <p className="font-display text-xl font-bold text-navy">{fmtTime(a.time)}</p>
              <p className="text-sm text-slate">{new Date(a.date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
            </div>
            <div>
              <p className="flex items-center gap-3 font-semibold text-navy">{a.patientName} <StatusBadge status={a.status} /></p>
              {a.reason && <p className="mt-1 text-slate">“{a.reason}”</p>}
              <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate">
                <a href={telHref(a.patientPhone)} className="inline-flex items-center gap-1 hover:text-royal"><Phone className="h-3.5 w-3.5" aria-hidden />{a.patientPhone}</a>
                <a href={`mailto:${a.patientEmail}`} className="inline-flex items-center gap-1 hover:text-royal"><Mail className="h-3.5 w-3.5" aria-hidden />{a.patientEmail}</a>
                <span>Ref {a.reference}</span>
              </p>
            </div>
            {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
              <div className="flex gap-2">
                {a.status === 'PENDING' && <ActionBtn onClick={() => update.mutate({ id: a.id, status: 'CONFIRMED' })} icon={Check} label="Confirm" />}
                <ActionBtn onClick={() => update.mutate({ id: a.id, status: 'COMPLETED' })} icon={CheckCheck} label="Complete" primary />
                <ActionBtn onClick={() => { if (confirmAction('Cancel this appointment?')) update.mutate({ id: a.id, status: 'CANCELLED' }) }} icon={X} label="Cancel" />
              </div>
            )}
          </article>
        ))}
      </div>
    </DashboardShell>
  )
}

function ActionBtn({ onClick, icon: Icon, label, primary }: { onClick: () => void; icon: typeof Check; label: string; primary?: boolean }) {
  return (
    <button onClick={onClick} className={clsx('inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold', primary ? 'bg-royal text-white hover:bg-royal-700' : 'text-navy ring-1 ring-slate-200 hover:bg-mist')}>
      <Icon className="h-4 w-4" aria-hidden />{label}
    </button>
  )
}

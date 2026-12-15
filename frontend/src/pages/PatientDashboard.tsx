import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarPlus, CalendarClock, Phone } from 'lucide-react'
import { DashboardShell, EmptyState, StatTile } from '@/components/DashboardShell'
import { ButtonLink, StatusBadge, Spinner, FormAlert, Button } from '@/components/ui'
import { api, confirmAction } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fmtTime } from '@/hooks/useDoctors'
import type { Appointment } from '@/lib/types'
import { site, telHref, todayIso } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const today = todayIso

export default function PatientDashboard() {
  useDocumentTitle('My Dashboard')
  const { user } = useAuth()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['my-appointments'], queryFn: () => api<Appointment[]>('/api/appointments/me') })
  const cancel = useMutation({
    mutationFn: (id: number) => api<Appointment>(`/api/appointments/${id}/cancel`, { method: 'PATCH' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-appointments'] }); qc.invalidateQueries({ queryKey: ['slots'] }) },
  })
  const list = q.data ?? []
  const upcoming = list.filter((a) => a.date >= today() && (a.status === 'PENDING_PAYMENT' || a.status === 'PENDING' || a.status === 'CONFIRMED')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const past = list.filter((a) => !upcoming.includes(a))
  return (
    <DashboardShell title={`Hello, ${user?.fullName.split(' ')[0]}`} subtitle="Your appointments and visit history." actions={<ButtonLink to="/book"><CalendarPlus className="h-4 w-4" aria-hidden />New appointment</ButtonLink>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Upcoming" value={upcoming.length} />
        <StatTile label="Completed visits" value={list.filter((a) => a.status === 'COMPLETED').length} tone="good" />
        <StatTile label="Cancelled" value={list.filter((a) => a.status === 'CANCELLED').length} tone="muted" />
      </div>
      {q.isLoading && <Spinner label="Loading appointments" />}
      {q.isError && <div className="mt-6"><FormAlert>{(q.error as Error).message}</FormAlert></div>}
      {cancel.isError && <div className="mt-6"><FormAlert>{(cancel.error as Error).message}</FormAlert></div>}
      {q.data && (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="up">
            <h2 id="up" className="font-display text-xl font-bold text-navy">Upcoming appointments</h2>
            <div className="mt-4 space-y-4">
              {upcoming.length === 0 && <EmptyState title="No upcoming appointments">Book a visit with one of our specialists.</EmptyState>}
              {upcoming.map((a) => (
                <article key={a.id} className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-royal text-white">
                    <span className="text-xs font-semibold uppercase">{new Date(a.date + 'T00:00').toLocaleDateString('en-GB', { month: 'short' })}</span>
                    <span className="font-display text-2xl font-extrabold leading-none">{new Date(a.date + 'T00:00').getDate()}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-lg font-bold text-navy">{a.doctorName}</p>
                    <p className="text-slate">{a.specialty} · <CalendarClock className="inline h-4 w-4" aria-hidden /> {fmtTime(a.time)}</p>
                    <p className="mt-1 text-sm text-slate">Ref <strong className="text-navy">{a.reference}</strong></p>
                  </div>
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <StatusBadge status={a.status} />
                    {a.status === 'PENDING_PAYMENT' && <ButtonLink to={`/pay/${a.reference}`} size="sm">Pay now</ButtonLink>}
                    {a.paymentStatus === 'PAID' && <ButtonLink to={`/receipt/${a.reference}`} size="sm" variant="ghost">Receipt</ButtonLink>}
                    {a.refundRequired && <span className="text-xs font-semibold text-amber-700">Refund in progress</span>}
                    <Button variant="secondary" size="sm" loading={cancel.isPending && cancel.variables === a.id}
                      onClick={() => { if (confirmAction(`Cancel your appointment with ${a.doctorName}?`)) cancel.mutate(a.id) }}>Cancel</Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section aria-labelledby="hist">
            <h2 id="hist" className="font-display text-xl font-bold text-navy">History</h2>
            <ul className="mt-4 divide-y divide-slate-100 rounded-2xl bg-white ring-1 ring-slate-200/70">
              {past.length === 0 && <li className="p-5 text-slate">No past appointments yet.</li>}
              {past.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 p-4">
                  <div><p className="font-semibold text-navy">{a.doctorName}</p><p className="text-sm text-slate">{new Date(a.date + 'T00:00').toLocaleDateString('en-GB')} · {fmtTime(a.time)}</p></div>
                  <span className="flex flex-col items-end gap-1"><StatusBadge status={a.status} />{a.paymentStatus === 'PAID' && <Link to={`/receipt/${a.reference}`} className="text-xs font-semibold text-royal hover:underline">Receipt</Link>}{a.refundRequired && <span className="text-xs font-semibold text-amber-700">Refund in progress</span>}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-mist p-5 text-sm text-navy">
              Need to reschedule? Call <a href={telHref(site.phones.appointments)} className="inline-flex items-center gap-1 font-semibold text-royal"><Phone className="h-3.5 w-3.5" aria-hidden />{site.phones.appointments}</a> with your booking reference.
            </div>
          </section>
        </div>
      )}
    </DashboardShell>
  )
}

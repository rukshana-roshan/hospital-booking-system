import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { Search } from 'lucide-react'
import { DashboardShell, StatTile, EmptyState } from '@/components/DashboardShell'
import { StatusBadge, Spinner, FormAlert, Input, Select } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fmtTime } from '@/hooks/useDoctors'
import type { AdminStats, Appointment, AppointmentStatus, ContactMessage, Role, User } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import { formatMoney } from '@/lib/config'

type Tab = 'appointments' | 'messages' | 'users'
const statuses: AppointmentStatus[] = ['PENDING_PAYMENT', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
const statusLabel = (s: string) => s === 'PENDING_PAYMENT' ? 'Awaiting payment' : s.charAt(0) + s.slice(1).toLowerCase()

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard')
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('appointments')
  const stats = useQuery({ queryKey: ['admin-stats'], queryFn: () => api<AdminStats>('/api/admin/stats'), refetchInterval: 60_000 })
  const tabs: Tab[] = user?.role === 'ADMIN' ? ['appointments', 'messages', 'users'] : ['appointments', 'messages']
  return (
    <DashboardShell title={user?.role === 'ADMIN' ? 'Hospital administration' : 'Front desk'} subtitle="Appointments, enquiries and accounts at a glance.">
      {stats.data && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
          <StatTile label="Appointments today" value={stats.data.appointmentsToday} />
          <StatTile label="Pending" value={stats.data.pending} tone="warn" />
          <StatTile label="Confirmed" value={stats.data.confirmed} />
          <StatTile label="Completed" value={stats.data.completed} tone="good" />
          <StatTile label="Registered patients" value={stats.data.patients} />
          <StatTile label="Doctors" value={stats.data.doctors} />
          <StatTile label="Unread messages" value={stats.data.unreadMessages} tone={stats.data.unreadMessages ? 'warn' : 'muted'} />
        </div>
      )}
      <div role="tablist" className="mt-10 inline-flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={clsx('h-10 rounded-lg px-4 text-sm font-semibold capitalize', tab === t ? 'bg-royal text-white' : 'text-navy hover:bg-mist')}>{t}</button>)}
      </div>
      <div className="mt-6">
        {tab === 'appointments' && <Appointments />}
        {tab === 'messages' && <Messages />}
        {tab === 'users' && <Users meId={user?.id} />}
      </div>
    </DashboardShell>
  )
}

function Appointments() {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const list = useQuery({ queryKey: ['admin-appointments'], queryFn: () => api<Appointment[]>('/api/admin/appointments') })
  const m = useMutation({
    mutationFn: ({ id, s }: { id: number; s: AppointmentStatus }) => api(`/api/admin/appointments/${id}/status`, { method: 'PATCH', json: { status: s } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-appointments'] }); qc.invalidateQueries({ queryKey: ['admin-stats'] }) },
  })
  if (list.isLoading) return <Spinner />
  if (list.isError) return <FormAlert>{(list.error as Error).message}</FormAlert>
  const rows = (list.data ?? []).filter((a) => (!status || a.status === status) &&
    (!q || `${a.reference} ${a.patientName} ${a.patientPhone} ${a.doctorName}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><span className="sr-only">Search appointments</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reference, patient, phone or doctor" className="pl-12" /></label>
        <label className="sm:w-56"><span className="sr-only">Filter by status</span>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</Select></label>
      </div>
      {m.isError && <div className="mt-4"><FormAlert>{(m.error as Error).message}</FormAlert></div>}
      {rows.length === 0 ? <div className="mt-6"><EmptyState title="No appointments found" /></div> : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200/70">
          <table className="w-full min-w-[980px] text-left text-[0.95rem]">
            <thead className="border-b border-slate-200 bg-canvas text-sm text-slate">
              <tr><th className="p-4 font-semibold">Reference</th><th className="p-4 font-semibold">Date & time</th><th className="p-4 font-semibold">Patient</th><th className="p-4 font-semibold">Doctor</th><th className="p-4 font-semibold">Payment</th><th className="p-4 font-semibold">Status</th><th className="p-4 font-semibold">Update</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="p-4 font-mono text-sm font-semibold text-navy">{a.reference}</td>
                  <td className="p-4">{new Date(a.date + 'T00:00').toLocaleDateString('en-GB')}<br /><span className="text-slate">{fmtTime(a.time)}</span></td>
                  <td className="p-4"><span className="font-semibold text-navy">{a.patientName}</span><br /><span className="text-sm text-slate">{a.patientPhone}</span></td>
                  <td className="p-4">{a.doctorName}<br /><span className="text-sm text-slate">{a.specialty}</span></td>
                  <td className="p-4"><PaymentCell a={a} /></td>
                  <td className="p-4"><StatusBadge status={a.status} /></td>
                  <td className="p-4">
                    <label><span className="sr-only">Change status for {a.reference}</span>
                      <Select value={a.status} onChange={(e) => m.mutate({ id: a.id, s: e.target.value as AppointmentStatus })} className="h-10 w-40 text-sm">
                        {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                      </Select></label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function PaymentCell({ a }: { a: Appointment }) {
  if (!a.paymentStatus) return <span className="text-slate">—</span>
  const tone = a.paymentStatus === 'PAID' ? 'text-green-700' : a.paymentStatus === 'PENDING' ? 'text-amber-700' : 'text-slate'
  return (
    <span className="text-sm">
      <span className={`font-semibold ${tone}`}>{a.paymentStatus.charAt(0) + a.paymentStatus.slice(1).toLowerCase()}</span>
      {a.amount != null && <><br /><span className="text-slate">{formatMoney(a.amount)}</span></>}
      {a.paymentStatus === 'PAID' && <><br /><Link to={`/receipt/${a.reference}`} className="font-semibold text-royal hover:underline">Receipt</Link></>}
      {a.refundRequired && <><br /><span className="font-semibold text-emergency">Refund required</span></>}
    </span>
  )
}

function Messages() {
  const qc = useQueryClient()
  const list = useQuery({ queryKey: ['admin-messages'], queryFn: () => api<ContactMessage[]>('/api/admin/messages') })
  const m = useMutation({
    mutationFn: (id: number) => api(`/api/admin/messages/${id}/handled`, { method: 'PATCH' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-messages'] }); qc.invalidateQueries({ queryKey: ['admin-stats'] }) },
  })
  if (list.isLoading) return <Spinner />
  if (list.isError) return <FormAlert>{(list.error as Error).message}</FormAlert>
  if (!list.data?.length) return <EmptyState title="No messages yet" />
  return (
    <div className="space-y-3">
      {list.data.map((c) => (
        <article key={c.id} className={clsx('rounded-2xl bg-white p-5 ring-1', c.handled ? 'ring-slate-200/70' : 'ring-royal/40')}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-navy">{c.subject}</p>
              <p className="text-sm text-slate">{c.fullName} · <a className="text-royal" href={`mailto:${c.email}`}>{c.email}</a>{c.phone ? ` · ${c.phone}` : ''} · {new Date(c.createdAt).toLocaleString('en-GB')}</p>
            </div>
            {c.handled ? <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-800 ring-1 ring-green-200">Handled</span>
              : <button onClick={() => m.mutate(c.id)} className="h-9 rounded-lg px-3 text-sm font-semibold text-royal ring-1 ring-royal/30 hover:bg-royal-50">Mark as handled</button>}
          </div>
          <p className="mt-3 whitespace-pre-line text-navy">{c.message}</p>
        </article>
      ))}
    </div>
  )
}

function Users({ meId }: { meId?: number }) {
  const qc = useQueryClient()
  const list = useQuery({ queryKey: ['admin-users'], queryFn: () => api<User[]>('/api/admin/users') })
  const m = useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) => api(`/api/admin/users/${id}/role`, { method: 'PATCH', json: { role } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  })
  if (list.isLoading) return <Spinner />
  if (list.isError) return <FormAlert>{(list.error as Error).message}</FormAlert>
  return (
    <div>
      {m.isError && <div className="mb-4"><FormAlert>{(m.error as Error).message}</FormAlert></div>}
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200/70">
        <table className="w-full min-w-[640px] text-left text-[0.95rem]">
          <thead className="border-b border-slate-200 bg-canvas text-sm text-slate"><tr><th className="p-4 font-semibold">Name</th><th className="p-4 font-semibold">Email</th><th className="p-4 font-semibold">Phone</th><th className="p-4 font-semibold">Role</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.data?.map((u) => (
              <tr key={u.id}>
                <td className="p-4 font-semibold text-navy">{u.fullName}</td><td className="p-4">{u.email}</td><td className="p-4">{u.phone}</td>
                <td className="p-4">
                  <label><span className="sr-only">Role for {u.fullName}</span>
                    <Select value={u.role} disabled={u.id === meId} onChange={(e) => m.mutate({ id: u.id, role: e.target.value as Role })} className="h-10 w-44 text-sm">
                      {(['PATIENT', 'DOCTOR', 'RECEPTIONIST', 'ADMIN'] as Role[]).map((r) => <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>)}
                    </Select></label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate">Note: giving someone the Doctor role also requires linking them to a doctor profile in the database (see README).</p>
    </div>
  )
}

/**
 * In-browser stand-in for the Spring Boot API, used only by the preview build
 * (VITE_DEMO=1). Nothing leaves the browser; data resets when the page reloads.
 */
import { demoDoctors } from '@/data/doctors'
import { ApiError } from './api'
import type { Appointment, ContactMessage, PaymentStatus, PaymentSummary, User } from './types'

type U = User & { pw: string }
const users: U[] = [
  { id: 1, fullName: 'Hospital Administrator', email: 'admin@anaverse.lk', phone: '+94 11 000 0000', role: 'ADMIN', pw: 'Admin@12345' },
  { id: 2, fullName: 'Dr. Nadeesha Perera', email: 'doctor@anaverse.lk', phone: '+94 77 000 0001', role: 'DOCTOR', pw: 'Demo@12345' },
  { id: 3, fullName: 'Front Desk (Demo)', email: 'reception@anaverse.lk', phone: '+94 77 000 0002', role: 'RECEPTIONIST', pw: 'Demo@12345' },
  { id: 4, fullName: 'Demo Patient', email: 'patient@anaverse.lk', phone: '+94 77 000 0003', role: 'PATIENT', pw: 'Demo@12345' },
]
const appts: (Appointment & { patientId?: number })[] = []
const msgs: ContactMessage[] = []
const pays = new Map<string, { status: PaymentStatus; amount: number; expiresAt: number; last4?: string; refund?: boolean; paidAt?: string }>()
const HOLD_MS = 15 * 60_000
let me: U | null = null
let seq = 1
const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const pub = ({ pw: _pw, ...u }: U): User => u
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const need = (...roles: string[]) => { if (!me) throw new ApiError(401, 'Please sign in to continue.'); if (roles.length && !roles.includes(me.role)) throw new ApiError(403, 'You do not have permission to do that.') }

function slots(slug: string, date: string) {
  const d = demoDoctors.find((x) => x.slug === slug)!
  if (date < today() || !d.availableDays.includes(days[new Date(date + 'T00:00').getDay()])) return []
  const out: { time: string; available: boolean }[] = []
  let [h, m] = d.startTime.split(':').map(Number); const [eh, em] = d.endTime.split(':').map(Number)
  const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes() + 30
  while (h * 60 + m + d.slotMinutes <= eh * 60 + em) {
    const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    const past = date === today() && h * 60 + m < nowMin
    out.push({ time: t, available: !past && !appts.some((a) => a.doctorId === d.id && a.date === date && a.time === t && a.status !== 'CANCELLED') })
    m += d.slotMinutes; while (m >= 60) { h++; m -= 60 }
  }
  return out
}

export async function demoApi<T>(path: string, method = 'GET', body?: any): Promise<T> {
  await new Promise((r) => setTimeout(r, 250))
  let m: RegExpExecArray | null
  const r = (v: unknown) => v as T
  if (path === '/api/auth/me') return r(me ? pub(me) : undefined)
  if (path === '/api/auth/login') {
    const u = users.find((x) => x.email === body.email.toLowerCase() && x.pw === body.password)
    if (!u) throw new ApiError(401, 'Incorrect email or password.')
    me = u; return r(pub(u))
  }
  if (path === '/api/auth/register') {
    if (users.some((x) => x.email === body.email.toLowerCase())) throw new ApiError(409, 'An account with this email already exists.')
    const u: U = { id: users.length + 1, fullName: body.fullName, email: body.email.toLowerCase(), phone: body.phone, role: 'PATIENT', pw: body.password }
    users.push(u); me = u; return r(pub(u))
  }
  if (path === '/api/auth/logout') { me = null; return r(undefined) }
  // release unpaid holds
  for (const a of appts) { const p = pays.get(a.reference); if (a.status === 'PENDING_PAYMENT' && p && p.expiresAt < Date.now()) { a.status = 'CANCELLED'; p.status = 'EXPIRED' } }
  const withPay = (a: Appointment) => { const p = pays.get(a.reference); return { ...a, paymentStatus: p?.status, amount: p?.amount, refundRequired: p?.refund ?? false } }
  const summary = (ref: string): PaymentSummary => {
    const a = appts.find((x) => x.reference === ref.toUpperCase()); const p = a && pays.get(a.reference)
    if (!a || !p) throw new ApiError(404, 'Booking not found.')
    return { reference: a.reference, appointmentStatus: a.status, paymentStatus: p.status, amount: p.amount, currency: 'LKR', expiresAt: new Date(p.expiresAt).toISOString(),
      doctorName: a.doctorName, specialty: a.specialty, date: a.date, time: a.time, testMode: true, cardLast4: p.last4 }
  }
  if ((m = /^\/api\/payments\/status\/(.+)$/.exec(path))) return r(summary(m[1]))
  if ((m = /^\/api\/payments\/receipt\/([^?]+)(?:\?email=(.*))?$/.exec(path))) {
    const a = appts.find((x) => x.reference === m![1].toUpperCase()); const p = a && pays.get(a.reference)
    const email = m[2] ? decodeURIComponent(m[2]).toLowerCase() : ''
    const allowed = a && (me?.role === 'ADMIN' || me?.role === 'RECEPTIONIST' || (me && a.patientId === me.id) || a.patientEmail.toLowerCase() === email)
    if (!a || !p || p.status !== 'PAID' || !allowed) throw new ApiError(404, 'Receipt not found.')
    return r({ receiptNumber: 'RCPT-' + a.reference.replace('AV-', ''), reference: a.reference, paidAt: p.paidAt, patientName: a.patientName, patientEmail: a.patientEmail,
      patientPhone: a.patientPhone, doctorName: a.doctorName, specialty: a.specialty, date: a.date, time: a.time, description: 'Specialist consultation - ' + a.specialty,
      amount: p.amount, currency: 'LKR', method: 'TEST', cardLast4: p.last4, testMode: true, refundRequired: !!p.refund })
  }
  if (path === '/api/payments/checkout') { const s = summary(body.reference); if (s.appointmentStatus !== 'PENDING_PAYMENT') throw new ApiError(400, 'The time reserved for payment has ended. Please book again.'); return r({ mode: 'test', fields: {} }) }
  if (path === '/api/payments/test/complete') {
    const a = appts.find((x) => x.reference === body.reference)!; const p = pays.get(a.reference)!
    if (a.status !== 'PENDING_PAYMENT') throw new ApiError(400, 'This appointment is not waiting for payment.')
    p.last4 = body.cardLast4
    if (body.success) { p.status = 'PAID'; p.paidAt = new Date().toISOString(); a.status = 'CONFIRMED' } else p.status = 'FAILED'
    return r(summary(a.reference))
  }
  if (path === '/api/doctors') return r(demoDoctors)
  if ((m = /^\/api\/doctors\/([^/?]+)\/slots\?date=(.+)$/.exec(path))) return r(slots(m[1], m[2]))
  if ((m = /^\/api\/doctors\/([^/]+)$/.exec(path))) {
    const d = demoDoctors.find((x) => x.slug === m![1]); if (!d) throw new ApiError(404, 'Doctor not found.'); return r(d)
  }
  if (path === '/api/appointments' && method === 'POST') {
    const d = demoDoctors.find((x) => x.id === body.doctorId)!
    if (!slots(d.slug, body.date).some((s) => s.time === body.time && s.available)) throw new ApiError(409, 'Sorry, that time has just been booked. Please choose another slot.')
    const a = { id: seq++, reference: 'AV-' + Math.random().toString(36).slice(2, 8).toUpperCase(), doctorId: d.id, doctorName: d.fullName, doctorSlug: d.slug, specialty: d.specialty,
      patientName: body.patientName, patientEmail: body.patientEmail, patientPhone: body.patientPhone, date: body.date, time: body.time, reason: body.reason,
      status: 'PENDING_PAYMENT' as const, createdAt: new Date().toISOString(), patientId: me?.id }
    appts.push(a); pays.set(a.reference, { status: 'PENDING', amount: d.consultationFee, expiresAt: Date.now() + HOLD_MS }); return r(withPay(a))
  }
  if (path === '/api/appointments/me') { need('PATIENT'); return r(appts.filter((a) => a.patientId === me!.id).map(withPay)) }
  if ((m = /^\/api\/appointments\/(\d+)\/cancel$/.exec(path))) { need('PATIENT'); const a = appts.find((x) => x.id === +m![1])!; a.status = 'CANCELLED'; const p = pays.get(a.reference); if (p?.status === 'PAID') p.refund = true; else if (p) p.status = 'CANCELLED'; return r(withPay(a)) }
  if (path === '/api/doctor/appointments') { need('DOCTOR'); return r(appts.filter((a) => a.doctorId === 1).map(withPay)) }
  if ((m = /^\/api\/(?:doctor|admin)\/appointments\/(\d+)\/status$/.exec(path))) { need('DOCTOR', 'ADMIN', 'RECEPTIONIST'); const a = appts.find((x) => x.id === +m![1])!; a.status = body.status; return r(a) }
  if (path === '/api/contact') { msgs.unshift({ id: msgs.length + 1, ...body, handled: false, createdAt: new Date().toISOString() }); return r({ message: 'Thank you. Our team will respond within one working day.' }) }
  if (path === '/api/admin/stats') {
    need('ADMIN', 'RECEPTIONIST')
    const c = (s: string) => appts.filter((a) => a.status === s).length
    return r({ patients: users.filter((u) => u.role === 'PATIENT').length, doctors: demoDoctors.length, appointmentsToday: appts.filter((a) => a.date === today()).length,
      pending: c('PENDING'), confirmed: c('CONFIRMED'), completed: c('COMPLETED'), cancelled: c('CANCELLED'), unreadMessages: msgs.filter((x) => !x.handled).length })
  }
  if (path === '/api/admin/appointments') { need('ADMIN', 'RECEPTIONIST'); return r([...appts].reverse().map(withPay)) }
  if (path === '/api/admin/messages') { need('ADMIN', 'RECEPTIONIST'); return r(msgs) }
  if ((m = /^\/api\/admin\/messages\/(\d+)\/handled$/.exec(path))) { need('ADMIN', 'RECEPTIONIST'); const x = msgs.find((y) => y.id === +m![1])!; x.handled = true; return r(x) }
  if (path === '/api/admin/users') { need('ADMIN'); return r(users.map(pub)) }
  if ((m = /^\/api\/admin\/users\/(\d+)\/role$/.exec(path))) {
    need('ADMIN'); const u = users.find((y) => y.id === +m![1])!
    if (u.id === me!.id) throw new ApiError(400, 'You cannot change your own role.'); u.role = body.role; return r(pub(u))
  }
  throw new ApiError(404, 'Not found.')
}

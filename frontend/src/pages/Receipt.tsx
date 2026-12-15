import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Printer, CheckCircle2, FlaskConical, ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Button, ButtonLink, Field, Input, FormAlert, Spinner } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fmtTime } from '@/hooks/useDoctors'
import { formatMoney, site } from '@/lib/config'
import type { Receipt as ReceiptData } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export const receiptEmailKey = (ref: string) => `av-receipt-email-${ref}`

function rememberedEmail(ref: string) {
  try { return sessionStorage.getItem(receiptEmailKey(ref)) ?? '' } catch { return '' }
}

export default function Receipt() {
  const reference = (useParams().reference ?? '').toUpperCase()
  useDocumentTitle(`Receipt ${reference}`)
  const { user, loading } = useAuth()
  const [email, setEmail] = useState(() => rememberedEmail(reference))
  const [draft, setDraft] = useState('')
  const q = useQuery({
    queryKey: ['receipt', reference, email, user?.id],
    enabled: !loading && (!!user || !!email),
    retry: false,
    queryFn: () => api<ReceiptData>(`/api/payments/receipt/${reference}${email ? `?email=${encodeURIComponent(email)}` : ''}`),
  })

  if (loading || q.isLoading) return <div className="container py-16"><Spinner label="Loading receipt" /></div>

  if (!q.data) {
    const notFound = q.error instanceof ApiError && q.error.status === 404
    return (
      <section className="container max-w-md py-16">
        <h1 className="font-display text-3xl font-bold text-navy">View your receipt</h1>
        <p className="mt-2 text-slate">Enter the email address you used when booking <strong>{reference}</strong>.</p>
        <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setEmail(draft.trim()) }}>
          {notFound && email && <FormAlert>We couldn’t find a paid booking with that reference and email.</FormAlert>}
          {q.isError && !notFound && <FormAlert>{(q.error as Error).message}</FormAlert>}
          <Field label="Email address" htmlFor="r-email"><Input id="r-email" type="email" autoComplete="email" value={draft} onChange={(e) => setDraft(e.target.value)} /></Field>
          <Button type="submit" className="w-full">Show receipt</Button>
        </form>
      </section>
    )
  }

  const r = q.data
  const print = () => { try { window.print() } catch { /* printing unavailable */ } }
  return (
    <section className="container max-w-3xl py-10 md:py-14 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <ButtonLink to={user ? '/dashboard' : '/'} variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" aria-hidden />Back</ButtonLink>
        <Button onClick={print}><Printer className="h-4 w-4" aria-hidden />Print or save as PDF</Button>
      </div>

      <article className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 md:p-10 print:rounded-none print:shadow-none print:ring-0" aria-label="Payment receipt">
        {r.testMode && (
          <p className="mb-6 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
            <FlaskConical className="h-4 w-4" aria-hidden />TEST RECEIPT: no real payment was taken.
          </p>
        )}
        <header className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-slate">{site.address.line1}, {site.address.line2}, {site.address.country}<br />{site.phones.general} · {site.email.general}</p>
          </div>
          <div className="sm:text-right">
            <h1 className="font-display text-2xl font-extrabold text-navy">Payment receipt</h1>
            <p className="mt-1 text-sm text-slate">Receipt no. <strong className="text-navy">{r.receiptNumber}</strong></p>
            <p className="text-sm text-slate">Paid on <strong className="text-navy">{r.paidAt ? new Date(r.paidAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'}</strong></p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-sm font-semibold text-green-800 ring-1 ring-green-200"><CheckCircle2 className="h-4 w-4" aria-hidden />Paid</p>
          </div>
        </header>

        <div className="grid gap-6 border-b border-slate-200 py-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate">Billed to</h2>
            <p className="mt-2 font-semibold text-navy">{r.patientName}</p>
            <p className="text-sm text-slate">{r.patientEmail}<br />{r.patientPhone}</p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate">Appointment</h2>
            <p className="mt-2 font-semibold text-navy">{r.doctorName}</p>
            <p className="text-sm text-slate">{r.specialty}<br />{new Date(r.date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at {fmtTime(r.time)}<br />Booking reference {r.reference}</p>
          </div>
        </div>

        <table className="mt-6 w-full text-left">
          <thead><tr className="border-b border-slate-200 text-sm text-slate"><th className="pb-3 font-semibold">Description</th><th className="pb-3 text-right font-semibold">Amount</th></tr></thead>
          <tbody>
            <tr className="border-b border-slate-100"><td className="py-4 text-navy">{r.description}</td><td className="py-4 text-right font-semibold text-navy">{formatMoney(r.amount)}</td></tr>
          </tbody>
          <tfoot>
            <tr><td className="pt-5 font-display text-lg font-bold text-navy">Total paid ({r.currency})</td><td className="pt-5 text-right font-display text-2xl font-extrabold text-navy">{formatMoney(r.amount)}</td></tr>
          </tfoot>
        </table>

        <dl className="mt-8 grid gap-x-6 gap-y-2 rounded-xl bg-canvas p-5 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-3"><dt className="text-slate">Payment method</dt><dd className="font-semibold text-navy">{r.method === 'TEST' ? 'Test card' : r.method ?? 'Card'}{r.cardLast4 ? ` ending ${r.cardLast4}` : ''}</dd></div>
          {r.providerPaymentId && <div className="flex justify-between gap-3"><dt className="text-slate">Transaction ID</dt><dd className="font-semibold text-navy">{r.providerPaymentId}</dd></div>}
          {r.refundRequired && <div className="flex justify-between gap-3 sm:col-span-2"><dt className="text-slate">Note</dt><dd className="font-semibold text-amber-700">Appointment cancelled: refund in progress</dd></div>}
        </dl>

        <p className="mt-8 text-sm text-slate">Thank you for choosing {site.name}. Please bring this receipt or your booking reference to your appointment. This is a computer-generated receipt and does not need a signature.</p>
      </article>
    </section>
  )
}

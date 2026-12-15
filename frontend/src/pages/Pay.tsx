import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Clock3, CreditCard, Lock, ShieldCheck, AlertTriangle, FlaskConical, Receipt } from 'lucide-react'
import clsx from 'clsx'
import { PageHero } from '@/components/PageHero'
import { Button, ButtonLink, Field, Input, FormAlert, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import { fmtTime } from '@/hooks/useDoctors'
import { formatMoney, site, telHref } from '@/lib/config'
import type { CheckoutResponse, PaymentSummary } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

/** /pay/:reference and /payment/result?ref=… (PayHere return page) */
export default function Pay() {
  const params = useParams()
  const [search] = useSearchParams()
  const reference = (params.reference ?? search.get('ref') ?? '').toUpperCase()
  const returning = !params.reference // arrived back from the payment gateway
  const cancelled = search.get('cancelled') === '1'
  useDocumentTitle('Payment')

  const [pollUntil] = useState(() => Date.now() + 90_000)
  const q = useQuery({
    queryKey: ['payment', reference],
    enabled: !!reference,
    queryFn: () => api<PaymentSummary>(`/api/payments/status/${reference}`),
    // After returning from the gateway, wait for its server-to-server confirmation.
    refetchInterval: (query) => {
      const d = query.state.data
      return returning && d && d.appointmentStatus === 'PENDING_PAYMENT' && d.paymentStatus === 'PENDING' && Date.now() < pollUntil ? 2000 : false
    },
  })

  if (!reference) return <Shell><FormAlert>No booking reference was given.</FormAlert></Shell>
  if (q.isLoading) return <Shell><Spinner label="Loading your booking" /></Shell>
  if (q.isError || !q.data) return <Shell><FormAlert>{(q.error as Error)?.message ?? 'Booking not found.'}</FormAlert></Shell>
  const s = q.data

  if (s.paymentStatus === 'PAID' && s.appointmentStatus !== 'CANCELLED') return <Confirmed s={s} />

  if (s.appointmentStatus !== 'PENDING_PAYMENT') {
    return (
      <Shell>
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200">
          <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" aria-hidden />
          <h2 className="mt-4 font-display text-2xl font-bold text-navy">This booking is no longer waiting for payment</h2>
          <p className="mt-2 text-slate">The time reserved for payment may have ended, so the slot was released. Please book again. If money was taken from your card, call us on <a className="font-semibold text-royal" href={telHref(site.phones.appointments)}>{site.phones.appointments}</a> with reference <strong>{s.reference}</strong>.</p>
          <ButtonLink to="/book" className="mt-6">Book again</ButtonLink>
        </div>
      </Shell>
    )
  }

  const waiting = returning && s.paymentStatus === 'PENDING'
  return (
    <Shell>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/60 md:p-8">
          <h2 className="font-display text-2xl font-bold text-navy">Pay to confirm your appointment</h2>
          <p className="mt-1 text-slate">Your slot is held for you. It is confirmed as soon as the payment succeeds.</p>
          <Countdown until={s.expiresAt} onEnd={() => q.refetch()} />
          {cancelled && <div className="mt-5"><FormAlert>Payment was cancelled. Your card was not charged. You can try again below.</FormAlert></div>}
          {s.paymentStatus === 'FAILED' && <div className="mt-5"><FormAlert>The payment did not go through. Please check your card details or try another card.</FormAlert></div>}
          {waiting ? (
            <div className="mt-6 rounded-xl bg-mist p-5" role="status"><Spinner label="Waiting for confirmation from the payment provider" /><p className="text-sm text-slate">This usually takes a few seconds. Please don’t close this page.</p></div>
          ) : s.testMode ? <TestCardForm s={s} /> : <PayHereButton s={s} />}
        </div>
        <Summary s={s} />
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageHero title="Secure payment" intro="Pay your consultation fee by credit or debit card to confirm your booking." crumbs={[['Book an Appointment', '/book'], ['Payment']]} />
      <section className="container max-w-5xl py-12 md:py-16">{children}</section>
    </>
  )
}

function Summary({ s }: { s: PaymentSummary }) {
  return (
    <aside className="h-fit rounded-2xl bg-navy p-6 text-white lg:sticky lg:top-32" aria-label="Booking summary">
      <p className="text-sm text-blue-200">Booking reference</p>
      <p className="font-display text-2xl font-extrabold tracking-wider">{s.reference}</p>
      <dl className="mt-5 space-y-3 border-t border-white/10 pt-5 text-[0.95rem]">
        <Row k="Doctor" v={s.doctorName} />
        <Row k="Speciality" v={s.specialty} />
        <Row k="Date" v={new Date(s.date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} />
        <Row k="Time" v={fmtTime(s.time)} />
      </dl>
      <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-5">
        <span className="text-blue-200">Total to pay</span>
        <span className="font-display text-3xl font-extrabold">{formatMoney(s.amount)}</span>
      </div>
    </aside>
  )
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between gap-4"><dt className="text-blue-200">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>

function Countdown({ until, onEnd }: { until: string; onEnd: () => void }) {
  const [left, setLeft] = useState(() => new Date(until).getTime() - Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      const l = new Date(until).getTime() - Date.now()
      setLeft(l)
      if (l <= 0) { clearInterval(t); onEnd() }
    }, 1000)
    return () => clearInterval(t)
  }, [until, onEnd])
  const m = Math.max(0, Math.floor(left / 60000)), sec = Math.max(0, Math.floor((left % 60000) / 1000))
  return (
    <p className={clsx('mt-4 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold', left < 120000 ? 'bg-emergency-50 text-emergency-700' : 'bg-amber-50 text-amber-800')}>
      <Clock3 className="h-4 w-4" aria-hidden />Slot held for {m}:{String(sec).padStart(2, '0')}
    </p>
  )
}

/** Real payments: card details are typed on PayHere's own secure page, never on ours. */
function PayHereButton({ s }: { s: PaymentSummary }) {
  const m = useMutation({
    mutationFn: () => api<CheckoutResponse>('/api/payments/checkout', { method: 'POST', json: { reference: s.reference } }),
    onSuccess: (c) => {
      if (c.mode !== 'payhere' || !c.actionUrl) return
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = c.actionUrl
      Object.entries(c.fields).forEach(([k, v]) => {
        const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; form.appendChild(i)
      })
      document.body.appendChild(form)
      form.submit()
    },
  })
  return (
    <div className="mt-6">
      <CardLogos />
      {m.isError && <div className="mt-4"><FormAlert>{(m.error as Error).message}</FormAlert></div>}
      <Button size="lg" className="mt-5 w-full sm:w-auto" loading={m.isPending || m.isSuccess} onClick={() => m.mutate()}>
        <Lock className="h-5 w-5" aria-hidden />Pay {formatMoney(s.amount)} by card
      </Button>
      <p className="mt-4 flex gap-2 text-sm text-slate"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />You will enter your card details on PayHere’s secure payment page. {site.name} never sees or stores your card number.</p>
    </div>
  )
}

function CardLogos() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-bold" aria-label="Accepted cards: Visa, Mastercard, American Express">
      <span className="rounded-md bg-[#1A1F71] px-2.5 py-1 italic text-white">VISA</span>
      <span className="rounded-md bg-[#252525] px-2.5 py-1 text-white"><span className="text-[#EB001B]">●</span><span className="-ml-1 text-[#F79E1B]">●</span> mastercard</span>
      <span className="rounded-md bg-[#2E77BC] px-2.5 py-1 text-white">AMEX</span>
    </div>
  )
}

// ---------- Development test mode ----------
const digits = (v: string) => v.replace(/\D/g, '')
function luhn(n: string) {
  let sum = 0, dbl = false
  for (let i = n.length - 1; i >= 0; i--) {
    let d = +n[i]
    if (dbl) { d *= 2; if (d > 9) d -= 9 }
    sum += d; dbl = !dbl
  }
  return n.length >= 13 && sum % 10 === 0
}
function brand(n: string) {
  if (/^4/.test(n)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard'
  if (/^3[47]/.test(n)) return 'American Express'
  return ''
}

function TestCardForm({ s }: { s: PaymentSummary }) {
  const qc = useQueryClient()
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvc: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const num = digits(card.number)
  const m = useMutation({
    mutationFn: (success: boolean) => api<PaymentSummary>('/api/payments/test/complete', { method: 'POST', json: { reference: s.reference, success, cardLast4: num.slice(-4) } }),
    onSuccess: (d) => { qc.setQueryData(['payment', s.reference], d); qc.invalidateQueries({ queryKey: ['my-appointments'] }) },
  })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (card.name.trim().length < 2) err.name = 'Enter the name shown on the card'
    if (!luhn(num)) err.number = 'Enter a valid card number'
    const [mm, yy] = card.expiry.split('/').map((x) => +x)
    const exp = new Date(2000 + (yy || 0), mm || 0, 1)
    if (!mm || mm > 12 || !yy || exp <= new Date()) err.expiry = 'Enter a valid future expiry date (MM/YY)'
    const cvcLen = brand(num) === 'American Express' ? 4 : 3
    if (digits(card.cvc).length !== cvcLen) err.cvc = `Enter the ${cvcLen}-digit security code`
    setErrors(err)
    if (Object.keys(err).length) return
    // Never sent anywhere: only "success" and the last 4 digits go to the server.
    m.mutate(!num.endsWith('0002'))
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <div className="flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
        <FlaskConical className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p><strong>Test payment mode.</strong> No real money is taken and the card details are not sent anywhere. Use card <strong>4242 4242 4242 4242</strong>, any future expiry and any CVC. Card <strong>4000 0000 0000 0002</strong> simulates a declined payment. Real card payments start once the hospital’s PayHere account is connected.</p>
      </div>
      <div className="mt-5"><CardLogos /></div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Name on card" htmlFor="cc-name" error={errors.name} required>
          <Input id="cc-name" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} aria-invalid={!!errors.name} />
        </Field></div>
        <div className="sm:col-span-2"><Field label="Card number" htmlFor="cc-number" error={errors.number} hint={brand(num) || undefined} required>
          <div className="relative">
            <Input id="cc-number" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" className="pl-12" maxLength={23}
              value={card.number} onChange={(e) => setCard({ ...card, number: digits(e.target.value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim() })} aria-invalid={!!errors.number} />
            <CreditCard className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden />
          </div>
        </Field></div>
        <Field label="Expiry (MM/YY)" htmlFor="cc-exp" error={errors.expiry} required>
          <Input id="cc-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} value={card.expiry}
            onChange={(e) => { const d = digits(e.target.value).slice(0, 4); setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }) }} aria-invalid={!!errors.expiry} />
        </Field>
        <Field label="Security code (CVC)" htmlFor="cc-cvc" error={errors.cvc} required>
          <Input id="cc-cvc" inputMode="numeric" autoComplete="cc-csc" type="password" maxLength={4} value={card.cvc}
            onChange={(e) => setCard({ ...card, cvc: digits(e.target.value).slice(0, 4) })} aria-invalid={!!errors.cvc} />
        </Field>
      </div>
      {m.isError && <div className="mt-5"><FormAlert>{(m.error as Error).message}</FormAlert></div>}
      <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" loading={m.isPending}><Lock className="h-5 w-5" aria-hidden />Pay {formatMoney(s.amount)}</Button>
    </form>
  )
}

function Confirmed({ s }: { s: PaymentSummary }) {
  return (
    <section className="container py-16 md:py-20">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-lift ring-1 ring-slate-200/60 md:p-12">
        <CheckCircle2 className="mx-auto h-16 w-16 text-success" aria-hidden />
        <h1 className="mt-6 font-display text-3xl font-bold text-navy">Payment successful. Your appointment is confirmed.</h1>
        {s.testMode && <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900"><FlaskConical className="h-4 w-4" aria-hidden />Test payment: no real money was taken</p>}
        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-slate">Booking reference</p>
        <p className="mt-1 font-display text-4xl font-extrabold tracking-wider text-royal">{s.reference}</p>
        <dl className="mt-8 space-y-3 rounded-xl bg-canvas p-5 text-left">
          <div className="flex justify-between gap-4"><dt className="text-slate">Doctor</dt><dd className="text-right font-semibold text-navy">{s.doctorName}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate">Date</dt><dd className="text-right font-semibold text-navy">{new Date(s.date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate">Time</dt><dd className="font-semibold text-navy">{fmtTime(s.time)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate">Paid</dt><dd className="font-semibold text-navy">{formatMoney(s.amount)}{s.cardLast4 ? ` · card ending ${s.cardLast4}` : ''}</dd></div>
        </dl>
        <p className="mt-6 text-sm text-slate">Please arrive 15 minutes early and bring your NIC and this reference.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink to={`/receipt/${s.reference}`}><Receipt className="h-4 w-4" aria-hidden />View receipt</ButtonLink>
          <ButtonLink to="/dashboard" variant="secondary">My appointments</ButtonLink>
        </div>
        <p className="mt-6 text-sm text-slate">Need to change something? <Link to="/contact" className="font-semibold text-royal">Contact us</Link></p>
      </div>
    </section>
  )
}


import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, Info, Lock } from 'lucide-react'
import clsx from 'clsx'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { Button, Field, Input, Textarea, Select, FormAlert, Spinner } from '@/components/ui'
import { useDoctors, useSlots, fmtTime } from '@/hooks/useDoctors'
import { services } from '@/data/services'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatMoney, site, telHref } from '@/lib/config'
import type { Appointment, Doctor } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const schema = z.object({
  patientName: z.string().trim().min(2, 'Please enter the patient’s full name').max(120),
  patientEmail: z.string().trim().email('Please enter a valid email address'),
  patientPhone: z.string().trim().regex(/^[+0-9 ]{9,20}$/, 'Please enter a valid phone number, e.g. +94 77 123 4567'),
  reason: z.string().trim().max(500, 'Please keep this under 500 characters').optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please confirm to continue' }) }),
})
type FormData = z.infer<typeof schema>

const steps = ['Specialist', 'Date & time', 'Your details', 'Payment']
const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Book() {
  useDocumentTitle('Book an Appointment', 'Book an appointment with an Anaverse Healthcare specialist online in three simple steps.')
  const [params] = useSearchParams()
  const { data: doctors = [] } = useDoctors()
  const [step, setStep] = useState(0)
  const [service, setService] = useState(params.get('service') ?? '')
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [date, setDate] = useState<string>('')
  const [time, setTime] = useState<string>('')
  const navigate = useNavigate()

  useEffect(() => {
    const slug = params.get('doctor')
    if (slug && !doctor) {
      const d = doctors.find((x) => x.slug === slug)
      if (d) { setDoctor(d); setStep(1) }
    }
  }, [params, doctors, doctor])

  const list = doctors.filter((d) => !service || d.serviceSlug === service)

  return (
    <>
      <PageHero title="Book an appointment" intro="Choose a specialist, pick a time, and pay by card to confirm. It takes about two minutes." crumbs={[['Book an Appointment']]} />
      <section className="container py-12 md:py-16">
        <ol className="mx-auto flex max-w-3xl items-center" aria-label="Booking progress">
          {steps.map((label, i) => (
            <li key={label} className={clsx('flex flex-1 items-center', i < steps.length - 1 && 'after:mx-3 after:h-0.5 after:flex-1 after:rounded-full', i < step ? 'after:bg-royal' : 'after:bg-slate-200')}>
              <span className="flex items-center gap-3" aria-current={i === step ? 'step' : undefined}>
                <span className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display font-bold', i < step ? 'bg-royal text-white' : i === step ? 'bg-royal text-white ring-4 ring-royal/15' : 'bg-white text-slate ring-1 ring-slate-300')}>
                  {i < step ? <Check className="h-5 w-5" aria-hidden /> : i + 1}
                </span>
                <span className={clsx('hidden text-sm font-semibold sm:block', i <= step ? 'text-navy' : 'text-slate')}>{label}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/60 md:p-8">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                {step === 0 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold text-navy">1. Choose your specialist</h2>
                    <div className="mt-5 max-w-sm">
                      <Field label="Filter by service" htmlFor="svc">
                        <Select id="svc" value={service} onChange={(e) => setService(e.target.value)}>
                          <option value="">All services</option>
                          {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                        </Select>
                      </Field>
                    </div>
                    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                      {list.map((d) => (
                        <li key={d.slug}>
                          <button type="button" onClick={() => { setDoctor(d); setDate(''); setTime(''); setStep(1) }}
                            className={clsx('flex w-full items-center gap-4 rounded-xl p-3 text-left ring-1 transition hover:ring-royal focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal', doctor?.slug === d.slug ? 'bg-royal-50 ring-royal' : 'ring-slate-200')}>
                            <SmartImage src={d.imagePath} alt="" position="center 20%" wrapperClassName="h-16 w-16 shrink-0 rounded-lg" />
                            <span className="min-w-0">
                              <span className="block font-display font-bold text-navy">{d.fullName}</span>
                              <span className="block text-sm text-slate">{d.specialty} · {formatMoney(d.consultationFee)}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {list.length === 0 && <p className="mt-6 text-slate">No specialists are listed for this service yet. Please call <a className="font-semibold text-royal" href={telHref(site.phones.appointments)}>{site.phones.appointments}</a>.</p>}
                  </div>
                )}
                {step === 1 && doctor && <DateTimeStep doctor={doctor} date={date} time={time} setDate={(d) => { setDate(d); setTime('') }} setTime={setTime} onBack={() => setStep(0)} onNext={() => setStep(2)} />}
                {step === 2 && doctor && <DetailsStep doctor={doctor} date={date} time={time} onBack={() => setStep(1)} onDone={(a) => navigate(`/pay/${a.reference}`)} onSlotTaken={() => { setTime(''); setStep(1) }} />}
              </motion.div>
            </AnimatePresence>
          </div>
          <Summary doctor={doctor} date={date} time={time} />
        </div>
      </section>
    </>
  )
}

function DateTimeStep({ doctor, date, time, setDate, setTime, onBack, onNext }: { doctor: Doctor; date: string; time: string; setDate: (d: string) => void; setTime: (t: string) => void; onBack: () => void; onNext: () => void }) {
  const days = useMemo(() => {
    const out: { iso: string; d: Date; open: boolean }[] = []
    const start = new Date()
    for (let i = 0; i < 28; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
      out.push({ iso: isoDate(d), d, open: doctor.availableDays.includes(dayNames[d.getDay()]) })
    }
    return out
  }, [doctor])
  const slots = useSlots(doctor.slug, date)
  return (
    <div>
      <button onClick={onBack} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline"><ChevronLeft className="h-4 w-4" aria-hidden />Change specialist</button>
      <h2 className="font-display text-2xl font-bold text-navy">2. Select a date and time</h2>
      <fieldset className="mt-6">
        <legend className="mb-3 font-semibold text-navy">Available dates (next 4 weeks)</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {days.map(({ iso, d, open }) => (
            <button key={iso} type="button" disabled={!open} onClick={() => setDate(iso)} aria-pressed={date === iso}
              aria-label={d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (open ? '' : ', no clinic')}
              className={clsx('rounded-xl py-2.5 text-center ring-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal',
                date === iso ? 'bg-royal text-white ring-royal' : open ? 'bg-white text-navy ring-slate-200 hover:ring-royal' : 'cursor-not-allowed bg-slate-50 text-slate-300 ring-slate-100')}>
              <span className="block text-xs font-medium uppercase">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
              <span className="block font-display text-lg font-bold">{d.getDate()}</span>
              <span className="block text-xs">{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {date && (
        <fieldset className="mt-8">
          <legend className="mb-3 font-semibold text-navy">Available times</legend>
          {slots.isLoading && <Spinner label="Checking availability" />}
          {slots.isError && <FormAlert>{(slots.error as Error).message}</FormAlert>}
          {slots.data && slots.data.length === 0 && <p className="text-slate">No times available on this date. Please choose another day.</p>}
          {slots.data && slots.data.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {slots.data.map((s) => (
                <button key={s.time} type="button" disabled={!s.available} onClick={() => setTime(s.time)} aria-pressed={time === s.time}
                  className={clsx('h-12 rounded-xl text-[0.95rem] font-semibold ring-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal',
                    time === s.time ? 'bg-royal text-white ring-royal' : s.available ? 'bg-white text-navy ring-slate-200 hover:ring-royal' : 'cursor-not-allowed bg-slate-50 text-slate-300 line-through ring-slate-100')}>
                  {fmtTime(s.time)}
                </button>
              ))}
            </div>
          )}
        </fieldset>
      )}
      <div className="mt-8 flex justify-end"><Button onClick={onNext} disabled={!date || !time}>Continue</Button></div>
    </div>
  )
}

function DetailsStep({ doctor, date, time, onBack, onDone, onSlotTaken }: { doctor: Doctor; date: string; time: string; onBack: () => void; onDone: (a: Appointment) => void; onSlotTaken: () => void }) {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { register, handleSubmit, setError, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { patientName: user?.fullName ?? '', patientEmail: user?.email ?? '', patientPhone: user?.phone ?? '', reason: '' },
  })
  const m = useMutation({
    mutationFn: (v: FormData) => api<Appointment>('/api/appointments', { method: 'POST', json: { doctorId: doctor.id, date, time, patientName: v.patientName, patientEmail: v.patientEmail, patientPhone: v.patientPhone, reason: v.reason || undefined } }),
    onSuccess: (a) => {
      try { sessionStorage.setItem(`av-receipt-email-${a.reference}`, a.patientEmail) } catch { /* storage unavailable */ }
      qc.invalidateQueries({ queryKey: ['slots'] }); qc.invalidateQueries({ queryKey: ['my-appointments'] }); onDone(a) },
    onError: (e) => {
      if (e instanceof ApiError && e.fieldErrors) Object.entries(e.fieldErrors).forEach(([k, msg]) => setError(k as keyof FormData, { message: msg }))
    },
  })
  return (
    <form onSubmit={handleSubmit((v) => m.mutate(v))} noValidate>
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline"><ChevronLeft className="h-4 w-4" aria-hidden />Change date or time</button>
      <h2 className="font-display text-2xl font-bold text-navy">3. Your details</h2>
      {!user && <p className="mt-2 text-slate"><Link to="/login?next=/book" className="font-semibold text-royal hover:underline">Sign in</Link> to keep all your appointments in one place, or continue as a guest.</p>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Patient full name" htmlFor="patientName" error={errors.patientName?.message} required>
          <Input id="patientName" autoComplete="name" aria-invalid={!!errors.patientName} aria-describedby="patientName-error" {...register('patientName')} /></Field></div>
        <Field label="Email" htmlFor="patientEmail" error={errors.patientEmail?.message} required>
          <Input id="patientEmail" type="email" autoComplete="email" aria-invalid={!!errors.patientEmail} {...register('patientEmail')} /></Field>
        <Field label="Mobile number" htmlFor="patientPhone" error={errors.patientPhone?.message} required>
          <Input id="patientPhone" type="tel" autoComplete="tel" placeholder="+94 77 123 4567" aria-invalid={!!errors.patientPhone} {...register('patientPhone')} /></Field>
        <div className="sm:col-span-2"><Field label="Reason for visit" htmlFor="reason" hint="Optional. A short note helps your doctor prepare." error={errors.reason?.message}>
          <Textarea id="reason" aria-invalid={!!errors.reason} {...register('reason')} /></Field></div>
        <label className="flex gap-3 sm:col-span-2">
          <input type="checkbox" className="mt-1 h-5 w-5 rounded border-slate-300 text-royal focus:ring-royal" {...register('consent')} />
          <span className="text-[0.95rem] text-slate">I agree that Anaverse Healthcare may use these details to manage this appointment, as described in the <Link to="/privacy" className="font-semibold text-royal hover:underline">Privacy Policy</Link>.</span>
        </label>
        {errors.consent && <p role="alert" className="-mt-3 text-sm font-medium text-emergency sm:col-span-2">{errors.consent.message}</p>}
      </div>
      {m.isError && (
        <div className="mt-6"><FormAlert>
          {(m.error as Error).message}
          {m.error instanceof ApiError && m.error.status === 409 && <button type="button" onClick={onSlotTaken} className="ml-2 underline">Pick another time</button>}
        </FormAlert></div>
      )}
      <div className="mt-8 flex justify-end"><Button type="submit" size="lg" loading={m.isPending}><Lock className="h-5 w-5" aria-hidden />Continue to payment · {formatMoney(doctor.consultationFee)}</Button></div>
    </form>
  )
}

function Summary({ doctor, date, time }: { doctor: Doctor | null; date: string; time: string }) {
  return (
    <aside className="h-fit rounded-2xl bg-navy p-6 text-white lg:sticky lg:top-32" aria-label="Booking summary">
      <h2 className="font-display text-lg font-bold">Your appointment</h2>
      {doctor ? (
        <div className="mt-5 flex items-center gap-4">
          <SmartImage src={doctor.imagePath} alt="" position="center 20%" wrapperClassName="h-14 w-14 shrink-0 rounded-xl" />
          <div><p className="font-semibold">{doctor.fullName}</p><p className="text-sm text-blue-200">{doctor.specialty}</p></div>
        </div>
      ) : <p className="mt-3 text-blue-200">Choose a specialist to begin.</p>}
      <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-[0.95rem]">
        <div className="flex justify-between gap-4"><dt className="text-blue-200">Date</dt><dd className="text-right font-semibold">{date ? new Date(date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-blue-200">Time</dt><dd className="font-semibold">{time ? fmtTime(time) : '—'}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-blue-200">Consultation fee</dt><dd className="font-semibold">{doctor ? formatMoney(doctor.consultationFee) : '—'}</dd></div>
      </dl>
      <p className="mt-6 flex gap-2 rounded-xl bg-white/5 p-3 text-sm text-blue-100"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Pay online by credit or debit card in the next step. Your appointment is confirmed as soon as the payment succeeds.</p>
    </aside>
  )
}


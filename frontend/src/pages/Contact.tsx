import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { Button, Field, Input, Textarea, Select, FormAlert } from '@/components/ui'
import { api } from '@/lib/api'
import { site, telHref } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const schema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().min(1, 'Please choose a subject'),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(4000),
})
type F = z.infer<typeof schema>

export default function Contact() {
  useDocumentTitle('Contact Us', 'Contact Anaverse Healthcare: phone numbers, address, opening hours and enquiry form.')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) })
  const m = useMutation({ mutationFn: (v: F) => api<{ message: string }>('/api/contact', { method: 'POST', json: v }), onSuccess: () => reset() })
  const contacts = [
    { icon: Phone, label: 'General enquiries', value: site.phones.general, href: telHref(site.phones.general) },
    { icon: Phone, label: 'Appointments', value: site.phones.appointments, href: telHref(site.phones.appointments) },
    { icon: MessageCircle, label: 'WhatsApp', value: site.phones.whatsapp, href: `https://wa.me/${site.phones.whatsapp.replace(/\D/g, '')}` },
    { icon: Mail, label: 'Email', value: site.email.general, href: `mailto:${site.email.general}` },
  ]
  return (
    <>
      <PageHero title="Contact us" intro="We’re here to help. Call, message or visit us, or send an enquiry below." crumbs={[['Contact']]} />
      <section className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {contacts.map((c) => (
              <a key={c.label} href={c.href} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 transition hover:ring-royal">
                <c.icon className="h-5 w-5 text-royal" aria-hidden />
                <p className="mt-3 text-sm text-slate">{c.label}</p>
                <p className="font-semibold text-navy">{c.value}</p>
              </a>
            ))}
          </div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/70">
            <p className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-royal" aria-hidden /><span><strong className="text-navy">{site.name}</strong><br />{site.address.line1}, {site.address.line2}, {site.address.country}</span></p>
            <h2 className="mt-6 flex items-center gap-2 font-display font-bold text-navy"><Clock className="h-5 w-5 text-royal" aria-hidden />Opening hours</h2>
            <dl className="mt-3 divide-y divide-slate-100">
              {site.hours.map((h) => <div key={h.label} className="flex flex-wrap justify-between gap-2 py-2.5"><dt className="text-slate">{h.label}</dt><dd className="font-medium text-navy">{h.value}</dd></div>)}
            </dl>
          </div>
          {import.meta.env.VITE_DEMO !== '1' && <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200/70">
            <iframe title={`Map showing ${site.name}`} className="h-72 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} />
          </div>}
        </div>
        <form onSubmit={handleSubmit((v) => m.mutate(v))} noValidate className="h-fit rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/60 md:p-8">
          <h2 className="font-display text-2xl font-bold text-navy">Send an enquiry</h2>
          <p className="mt-1 text-slate">We reply within one working day. For medical emergencies, call <a href={telHref(site.phones.emergency)} className="font-semibold text-emergency">{site.phones.emergency}</a>.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="c-name" error={errors.fullName?.message} required><Input id="c-name" autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} /></Field>
            <Field label="Email" htmlFor="c-email" error={errors.email?.message} required><Input id="c-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} /></Field>
            <Field label="Phone" htmlFor="c-phone" hint="Optional"><Input id="c-phone" type="tel" autoComplete="tel" {...register('phone')} /></Field>
            <Field label="Subject" htmlFor="c-subject" error={errors.subject?.message} required>
              <Select id="c-subject" aria-invalid={!!errors.subject} defaultValue="" {...register('subject')}>
                <option value="" disabled>Choose a subject</option>
                <option>Appointments</option><option>Billing & insurance</option><option>Medical records</option><option>Feedback</option><option>Careers</option><option>Other</option>
              </Select>
            </Field>
            <div className="sm:col-span-2"><Field label="Message" htmlFor="c-msg" error={errors.message?.message} required><Textarea id="c-msg" aria-invalid={!!errors.message} {...register('message')} /></Field></div>
          </div>
          <p className="mt-4 text-sm text-slate">Please do not include detailed medical information in this form.</p>
          <div className="mt-5 space-y-4">
            {m.isSuccess && <FormAlert kind="success">{m.data.message}</FormAlert>}
            {m.isError && <FormAlert>{(m.error as Error).message}</FormAlert>}
            <Button type="submit" size="lg" loading={m.isPending} className="w-full sm:w-auto">Send message</Button>
          </div>
        </form>
      </section>
    </>
  )
}

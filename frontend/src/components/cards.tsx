import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarClock, GraduationCap, Clock3, Phone, Siren } from 'lucide-react'
import { SmartImage } from './SmartImage'
import { ButtonLink } from './ui'
import type { Doctor } from '@/lib/types'
import type { Service } from '@/data/services'
import type { Article } from '@/data/articles'
import { formatDate } from '@/data/articles'
import { availabilityText } from '@/hooks/useDoctors'
import { site, telHref } from '@/lib/config'

export function DoctorCard({ d }: { d: Doctor }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-card transition-shadow hover:shadow-lift">
      <SmartImage src={d.imagePath} alt={`Portrait of ${d.fullName}, ${d.specialty}`} position="center 20%" wrapperClassName="aspect-[4/4.4]"
        className="transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold text-royal">{d.specialty}</p>
        <h3 className="mt-1 font-display text-xl font-bold text-navy">{d.fullName}</h3>
        <ul className="mt-4 space-y-2 text-[0.92rem] text-slate">
          <li className="flex gap-2.5"><GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden />{d.qualifications}</li>
          <li className="flex gap-2.5"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden />{d.experienceYears} years’ experience</li>
          <li className="flex gap-2.5"><CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden />{availabilityText(d)}</li>
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
          <ButtonLink to={`/doctors/${d.slug}`} variant="secondary" size="sm" aria-label={`View profile of ${d.fullName}`}>View Profile</ButtonLink>
          <ButtonLink to={`/book?doctor=${d.slug}`} size="sm" aria-label={`Book an appointment with ${d.fullName}`}>Book</ButtonLink>
        </div>
      </div>
    </article>
  )
}

export function ServiceCard({ s, variant = 'image' }: { s: Service; variant?: 'image' | 'compact' }) {
  const Icon = s.icon
  if (variant === 'compact') {
    return (
      <Link to={`/services/${s.slug}`} className="group flex h-full flex-col rounded-2xl border border-slate-200/70 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-royal/30 hover:shadow-lift focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mist text-royal transition-colors group-hover:bg-royal group-hover:text-white"><Icon className="h-6 w-6" aria-hidden /></span>
        <h3 className="mt-5 font-display text-lg font-bold text-navy">{s.name}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] text-slate">{s.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal">Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
      </Link>
    )
  }
  return (
    <Link to={`/services/${s.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-card transition hover:shadow-lift focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal">
      <div className="relative">
        <SmartImage src={s.image} alt={s.imageAlt} wrapperClassName="aspect-[4/3]" className="transition-transform duration-500 group-hover:scale-[1.04]" />
        <span className="absolute bottom-0 left-6 flex h-12 w-12 translate-y-1/2 items-center justify-center rounded-xl bg-royal text-white shadow-card"><Icon className="h-6 w-6" aria-hidden /></span>
      </div>
      <div className="flex flex-1 flex-col p-6 pt-9">
        <h3 className="font-display text-lg font-bold text-navy">{s.name}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] text-slate">{s.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal">View service <ArrowUpRight className="h-4 w-4" aria-hidden /></span>
      </div>
    </Link>
  )
}

export function ArticleCard({ a, large = false }: { a: Article; large?: boolean }) {
  return (
    <Link to={`/articles/${a.slug}`} className="group flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal rounded-2xl">
      <SmartImage src={a.image} alt={a.alt} wrapperClassName={large ? 'aspect-[16/10] rounded-2xl' : 'aspect-[3/2] rounded-2xl'} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="pt-5">
        <p className="flex items-center gap-3 text-sm"><span className="font-semibold text-royal">{a.category}</span><span className="text-slate">{formatDate(a.date)} · {a.readMinutes} min read</span></p>
        <h3 className={`mt-2 font-display font-bold text-navy group-hover:text-royal ${large ? 'text-2xl md:text-[1.75rem] md:leading-tight' : 'text-xl'}`}>{a.title}</h3>
        <p className="mt-2 text-slate">{a.excerpt}</p>
      </div>
    </Link>
  )
}

export function EmergencyBanner() {
  return (
    <section aria-labelledby="emergency-banner" className="container py-16 md:py-20">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-emergency px-6 py-10 text-white md:px-12 md:py-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" aria-hidden />
        <div className="absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-white/5" aria-hidden />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="flex gap-5">
            <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex"><Siren className="h-8 w-8" aria-hidden /></span>
            <div>
              <h2 id="emergency-banner" className="font-display text-2xl font-bold md:text-3xl">Need emergency help right now?</h2>
              <p className="mt-2 max-w-xl text-red-50">Our emergency department and ambulance team are ready 24 hours a day. For life-threatening emergencies, call the national ambulance on <strong>{site.phones.emergency}</strong>.</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={telHref(site.phones.hospitalEmergency)} className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-white px-6 text-lg font-bold text-emergency-700 hover:bg-red-50">
              <Phone className="h-5 w-5" aria-hidden />{site.phones.hospitalEmergency}
            </a>
            <ButtonLink to="/emergency" variant="ghost" size="lg" className="text-white ring-1 ring-white/40 hover:bg-white/10">Emergency information</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

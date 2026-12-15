import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, CheckCircle2, ShieldCheck, Stethoscope, UserRoundSearch, CalendarDays, BadgeCheck, Quote, HeartPulse, Building2, Ambulance, Users } from 'lucide-react'
import { SmartImage } from '@/components/SmartImage'
import { ButtonLink, SectionHeading, Reveal, DemoNote, Eyebrow } from '@/components/ui'
import { DoctorCard, ServiceCard, ArticleCard, EmergencyBanner } from '@/components/cards'
import { site } from '@/lib/config'
import { services } from '@/data/services'
import { featuredFacilities } from '@/data/facilities'
import { articles } from '@/data/articles'
import { testimonials } from '@/data/testimonials'
import { useDoctors } from '@/hooks/useDoctors'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Home() {
  useDocumentTitle('', 'Specialist consultations, 24/7 emergency care, diagnostics and modern facilities in Colombo. Book your appointment online.')
  return (
    <>
      <Hero />
      <Stats />
      <About />
      <Services />
      <Doctors />
      <Facilities />
      <HowToBook />
      <Testimonials />
      <Articles />
      <EmergencyBanner />
    </>
  )
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <SmartImage src="/images/hero/hero-doctor-child.webp" alt="A doctor smiling as she talks with a young patient in a bright hospital consultation room"
        priority tone="dark" position="70% 30%" wrapperClassName="aspect-[4/3] w-full !bg-navy sm:aspect-[16/9] md:!absolute md:inset-0 md:-z-10 md:aspect-auto" />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-navy/95 via-navy/60 to-navy/5 md:block" aria-hidden />
      <div className="container flex items-center pb-36 pt-10 md:min-h-[680px] md:pb-40 md:pt-16">
        <div className="max-w-[620px] text-white">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-blue-50 ring-1 ring-white/20 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 text-blue-200" aria-hidden /> Specialist-led care · Emergency open 24/7
          </p>
          <h1 className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-[3.75rem]">
            Exceptional Healthcare for You and Your Family
          </h1>
          <p className="mt-6 max-w-[540px] text-lg text-blue-50/90 md:text-xl md:leading-relaxed">
            Experience compassionate care, experienced medical professionals and modern healthcare facilities dedicated to your well-being.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/book" size="lg"><CalendarCheck className="h-5 w-5" aria-hidden />Book an Appointment</ButtonLink>
            <ButtonLink to="/services" size="lg" variant="ghost" className="text-white ring-1 ring-white/40 hover:bg-white/10">Explore Our Services</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

function Stats() {
  const icons = [Stethoscope, Users, Building2, HeartPulse]
  return (
    <section aria-label="Hospital at a glance" className="container relative z-10 -mt-24 md:-mt-28">
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-slate-200/60 lg:grid-cols-4">
        {site.stats.items.map((s, i) => {
          const Icon = icons[i]
          return (
            <div key={s.label} className="flex items-center gap-4 border-slate-100 p-6 md:p-8 [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0 [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mist text-royal sm:flex"><Icon className="h-6 w-6" aria-hidden /></span>
              <div>
                <p className="font-display text-3xl font-extrabold tracking-tight text-navy md:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-slate md:text-[0.95rem]">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>
      {site.stats.isSample && <p className="mt-3 text-center text-xs text-slate">Figures shown are sample data for demonstration and will be replaced with verified hospital information.</p>}
    </section>
  )
}

function About() {
  const points = ['Compassionate, patient-centred care', 'Qualified, experienced medical professionals', 'Modern diagnostic and treatment facilities', 'Emergency support around the clock']
  return (
    <section className="container grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
      <Reveal className="relative">
        <SmartImage src="/images/hospital/exterior.webp" alt="Modern glass-fronted exterior of Anaverse Healthcare hospital at dusk" wrapperClassName="aspect-[5/4] rounded-[1.75rem]" />
        <div className="absolute -bottom-8 right-6 hidden max-w-[260px] rounded-2xl bg-white p-5 shadow-lift ring-1 ring-slate-200/60 sm:block md:-right-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emergency-50 text-emergency"><Ambulance className="h-6 w-6" aria-hidden /></span>
            <div><p className="font-display font-bold text-navy">24/7 Emergency</p><p className="text-sm text-slate">Ambulance & trauma care</p></div>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <SectionHeading eyebrow="About Anaverse" title="Healthcare that puts people first" />
        <p className="mt-5 text-lg text-slate">Anaverse Healthcare brings together experienced specialists, skilled nurses and modern technology under one roof. Every visit is designed around you: clear explanations, respectful care and a team that coordinates every step.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {points.map((p) => <li key={p} className="flex gap-3 text-navy"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-royal" aria-hidden /><span className="font-medium">{p}</span></li>)}
        </ul>
        <ButtonLink to="/about" variant="secondary" className="mt-10">More about us <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
      </Reveal>
    </section>
  )
}

function Services() {
  const featured = services.filter((s) => ['general-medicine', 'cardiology', 'paediatrics', 'emergency-care'].includes(s.slug))
  const rest = services.filter((s) => !featured.includes(s))
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Medical services" title="Specialist care across every stage of life" intro="From routine check-ups to complex treatment, our departments work together so you receive the right care at the right time." />
          <ButtonLink to="/services" variant="secondary" className="shrink-0">All services <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((s, i) => <Reveal key={s.slug} delay={i * 0.05}><ServiceCard s={s} /></Reveal>)}
        </div>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl bg-slate-200/70 ring-1 ring-slate-200/70 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((s) => {
            const Icon = s.icon
            return (
              <li key={s.slug} className="bg-white">
                <Link to={`/services/${s.slug}`} className="group flex items-center gap-4 p-5 hover:bg-mist/60 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-royal">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mist text-royal group-hover:bg-royal group-hover:text-white"><Icon className="h-5 w-5" aria-hidden /></span>
                  <span className="font-display font-bold text-navy">{s.name}</span>
                  <ArrowRight className="ml-auto h-4 w-4 text-slate transition-transform group-hover:translate-x-1 group-hover:text-royal" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Doctors() {
  const { data } = useDoctors()
  return (
    <section className="container py-20 md:py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading eyebrow="Our specialists" title="Meet the doctors behind your care" intro="Consultants with years of experience, who take the time to listen and explain." />
        <ButtonLink to="/doctors" variant="secondary" className="shrink-0">Find a doctor <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
      </div>
      {site.demoContent && <DemoNote className="mt-6">Doctor profiles shown are fictional demonstration profiles.</DemoNote>}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {(data ?? []).slice(0, 4).map((d, i) => <Reveal key={d.slug} delay={i * 0.05}><DoctorCard d={d} /></Reveal>)}
      </div>
    </section>
  )
}

function Facilities() {
  const [a, b, c, d, e, f] = featuredFacilities
  const Tile = ({ x, className }: { x: typeof a; className?: string }) => (
    <Link to={`/facilities#${x.slug}`} className={`group relative block overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className ?? ''}`}>
      <SmartImage src={x.image} alt={x.alt} tone="dark" wrapperClassName="!absolute inset-0" className="transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <h3 className="font-display text-lg font-bold text-white md:text-xl">{x.name}</h3>
        <p className="mt-1 hidden max-w-sm text-sm text-blue-100 md:block">{x.text}</p>
      </div>
    </Link>
  )
  return (
    <section className="bg-navy py-20 text-white md:py-28">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <Eyebrow className="!text-blue-300">Modern facilities</Eyebrow>
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-[2.5rem] md:leading-[1.15]">Technology and spaces designed for recovery</h2>
          </div>
          <ButtonLink to="/facilities" variant="light" className="shrink-0">Tour our facilities <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
        </div>
        <div className="mt-12 grid auto-rows-[220px] gap-4 md:grid-cols-4 md:auto-rows-[240px]">
          <Tile x={a} className="md:col-span-2 md:row-span-2" />
          <Tile x={b} className="md:col-span-2" />
          <Tile x={c} />
          <Tile x={d} />
          <Tile x={e} className="md:col-span-2" />
          <Tile x={f} className="md:col-span-2" />
        </div>
      </div>
    </section>
  )
}

function HowToBook() {
  const steps = [
    { icon: UserRoundSearch, title: 'Choose your specialist', text: 'Search by name or speciality and read each doctor’s profile.' },
    { icon: CalendarDays, title: 'Select a date and time', text: 'See live availability and pick the slot that suits you.' },
    { icon: BadgeCheck, title: 'Confirm your appointment', text: 'Pay securely by card and your booking is confirmed instantly.' },
  ]
  return (
    <section className="container py-20 md:py-28">
      <SectionHeading align="center" eyebrow="Simple booking" title="Book an appointment in three steps" intro="No queues, no phone tag. Booking online takes about two minutes." />
      <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
        <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-royal/30 to-transparent md:block" aria-hidden />
        {steps.map((s, i) => (
          <li key={s.title} className="relative rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-slate-200/60">
            <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-royal text-white shadow-card">
              <s.icon className="h-7 w-7" aria-hidden />
              <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white font-display text-sm font-bold text-royal ring-2 ring-royal">{i + 1}</span>
            </span>
            <h3 className="mt-6 font-display text-xl font-bold text-navy">{s.title}</h3>
            <p className="mt-2 text-slate">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center"><ButtonLink to="/book" size="lg">Start booking <ArrowRight className="h-5 w-5" aria-hidden /></ButtonLink></div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="bg-mist/60 py-20 md:py-28">
      <div className="container">
        <SectionHeading eyebrow="Patient feedback" title="What patients value about their care" />
        <DemoNote className="mt-6">The feedback below is fictional demonstration content and does not describe real patients.</DemoNote>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure key={i} className="flex flex-col rounded-2xl bg-white p-8 shadow-card ring-1 ring-slate-200/60">
              <Quote className="h-8 w-8 text-royal/30" aria-hidden />
              <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-navy">{t.quote}</blockquote>
              <figcaption className="mt-6 border-t border-slate-100 pt-5 text-sm"><span className="font-semibold text-navy">{t.name}</span><span className="text-slate"> · {t.context}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Articles() {
  const [lead, ...others] = articles
  return (
    <section className="container py-20 md:py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading eyebrow="Health news & articles" title="Practical advice from our clinicians" />
        <ButtonLink to="/articles" variant="secondary" className="shrink-0">All articles <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <ArticleCard a={lead} large />
        <div className="flex flex-col gap-8">
          {others.slice(0, 2).map((a) => (
            <Link key={a.slug} to={`/articles/${a.slug}`} className="group grid grid-cols-[140px_1fr] gap-5 sm:grid-cols-[200px_1fr]">
              <SmartImage src={a.image} alt={a.alt} wrapperClassName="aspect-[4/3] rounded-xl" />
              <div>
                <p className="text-sm font-semibold text-royal">{a.category}</p>
                <h3 className="mt-1 font-display text-lg font-bold leading-snug text-navy group-hover:text-royal">{a.title}</h3>
                <p className="mt-1 hidden text-[0.95rem] text-slate sm:block">{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

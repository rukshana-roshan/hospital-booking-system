import { useParams } from 'react-router-dom'
import { CheckCircle2, Phone, CalendarCheck } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { DoctorCard, ServiceCard } from '@/components/cards'
import { ButtonLink, SectionHeading, DemoNote } from '@/components/ui'
import { serviceBySlug, services } from '@/data/services'
import { useDoctors } from '@/hooks/useDoctors'
import { site, telHref } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const s = serviceBySlug(slug)
  const { data: doctors } = useDoctors()
  useDocumentTitle(s?.name ?? 'Service not found', s?.summary)
  if (!s) return <NotFound />
  const team = (doctors ?? []).filter((d) => d.serviceSlug === s.slug)
  const related = services.filter((x) => x.slug !== s.slug).slice(0, 3)
  return (
    <>
      <PageHero title={s.name} intro={s.summary} crumbs={[['Services', '/services'], [s.name]]} />
      <section className="container grid gap-12 py-16 md:py-20 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <SmartImage src={s.image} alt={s.imageAlt} wrapperClassName="aspect-[16/9] rounded-2xl" />
          <p className="mt-8 text-xl leading-relaxed text-navy">{s.intro}</p>
          <h2 className="mt-12 font-display text-2xl font-bold text-navy">Conditions and care we provide</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {s.treats.map((t) => <li key={t} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-200/70"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-royal" aria-hidden />{t}</li>)}
          </ul>
          <h2 className="mt-12 font-display text-2xl font-bold text-navy">What to expect</h2>
          <ol className="mt-5 space-y-4">
            {s.expect.map((e, i) => (
              <li key={e.title} className="flex gap-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-royal font-display font-bold text-white">{i + 1}</span>
                <div><h3 className="font-display text-lg font-bold text-navy">{e.title}</h3><p className="text-slate">{e.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-2xl bg-navy p-8 text-white">
            <h2 className="font-display text-xl font-bold">Book with {s.name}</h2>
            <p className="mt-2 text-blue-100">Choose a specialist and a time that suits you.</p>
            <ButtonLink to={`/book?service=${s.slug}`} variant="light" className="mt-6 w-full"><CalendarCheck className="h-5 w-5" aria-hidden />Book an appointment</ButtonLink>
            <a href={telHref(site.phones.appointments)} className="mt-3 flex h-12 items-center justify-center gap-2 rounded-xl font-semibold ring-1 ring-white/30 hover:bg-white/10"><Phone className="h-4 w-4" aria-hidden />{site.phones.appointments}</a>
          </div>
        </aside>
      </section>
      {team.length > 0 && (
        <section className="bg-white py-16 md:py-20">
          <div className="container">
            <SectionHeading eyebrow="Your care team" title={`${s.name} specialists`} />
            {site.demoContent && <DemoNote className="mt-5">Fictional demonstration profiles.</DemoNote>}
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{team.map((d) => <DoctorCard key={d.slug} d={d} />)}</div>
          </div>
        </section>
      )}
      <section className="container py-16 md:py-20">
        <SectionHeading title="Related services" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">{related.map((r) => <ServiceCard key={r.slug} s={r} variant="compact" />)}</div>
      </section>
    </>
  )
}

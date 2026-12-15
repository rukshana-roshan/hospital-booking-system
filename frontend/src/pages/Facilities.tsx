import { CheckCircle2 } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { Reveal } from '@/components/ui'
import { EmergencyBanner } from '@/components/cards'
import { facilities } from '@/data/facilities'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Facilities() {
  useDocumentTitle('Hospital Facilities', 'Intensive care, operating theatres, MRI and CT, laboratory, VIP suites and 24-hour ambulance services.')
  return (
    <>
      <PageHero title="Hospital facilities" intro="Modern equipment and thoughtfully designed spaces, so treatment is safe and recovery is comfortable." crumbs={[['Facilities']]} image="/images/facilities/operating-theatre.webp" />
      <section className="container space-y-20 py-16 md:space-y-28 md:py-24">
        {facilities.map((f, i) => (
          <Reveal key={f.slug}>
            <article id={f.slug} className="grid scroll-mt-32 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <SmartImage src={f.image} alt={f.alt} wrapperClassName={`aspect-[16/11] rounded-2xl ${i % 2 ? 'lg:order-2' : ''}`} />
              <div>
                <p className="font-display text-sm font-bold text-royal">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-navy">{f.name}</h2>
                <p className="mt-4 text-lg text-slate">{f.text}</p>
                <ul className="mt-6 space-y-3">
                  {f.points.map((p) => <li key={p} className="flex gap-3 font-medium text-navy"><CheckCircle2 className="mt-0.5 h-5 w-5 text-royal" aria-hidden />{p}</li>)}
                </ul>
              </div>
            </article>
          </Reveal>
        ))}
      </section>
      <EmergencyBanner />
    </>
  )
}

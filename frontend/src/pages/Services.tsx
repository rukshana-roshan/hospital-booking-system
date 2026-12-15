import { PageHero } from '@/components/PageHero'
import { ServiceCard, EmergencyBanner } from '@/components/cards'
import { Reveal } from '@/components/ui'
import { services } from '@/data/services'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Services() {
  useDocumentTitle('Medical Services', 'Explore medical services at Anaverse Healthcare, from general medicine and cardiology to maternity, radiology and physiotherapy.')
  return (
    <>
      <PageHero title="Medical services" intro="Twelve specialist departments, supported by on-site diagnostics, theatres and 24-hour emergency care." crumbs={[['Services']]} image="/images/facilities/consultation-room.webp" />
      <section className="container py-16 md:py-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => <Reveal key={s.slug} delay={(i % 3) * 0.05}><ServiceCard s={s} /></Reveal>)}
        </div>
      </section>
      <EmergencyBanner />
    </>
  )
}

import { HeartHandshake, ShieldCheck, Lightbulb, Users, Target, Eye } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { SectionHeading, Reveal, ButtonLink } from '@/components/ui'
import { EmergencyBanner } from '@/components/cards'
import { site } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const values = [
  { icon: HeartHandshake, title: 'Compassion', text: 'We treat every patient as we would want our own family to be treated.' },
  { icon: ShieldCheck, title: 'Safety', text: 'Rigorous clinical standards, infection control and medicine safety in everything we do.' },
  { icon: Lightbulb, title: 'Clarity', text: 'Plain-language explanations so you can make informed decisions about your care.' },
  { icon: Users, title: 'Teamwork', text: 'Doctors, nurses and therapists working together around each patient.' },
]

export default function About() {
  useDocumentTitle('About Us', 'Learn about Anaverse Healthcare: our mission, values and the team behind your care.')
  return (
    <>
      <PageHero title="Caring for families with skill and compassion" intro={`${site.name} combines specialist expertise with a warm, personal approach to care.`} crumbs={[['About Us']]} image="/images/hospital/exterior.webp" imageAlt="Hospital exterior" />
      <section className="container grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow="Who we are" title="A modern hospital built around people" />
          <div className="mt-6 space-y-5 text-lg text-slate">
            <p>Anaverse Healthcare was founded with a simple belief: excellent medicine and genuine kindness belong together. Our specialists, nurses and support teams work side by side so that every patient receives coordinated, unhurried care.</p>
            <p>From outpatient clinics to intensive care, our facilities are designed for comfort, safety and recovery, with technology that helps our clinicians diagnose accurately and treat effectively.</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
          <SmartImage src="/images/facilities/consultation-room.webp" alt="Specialist consultation room" wrapperClassName="aspect-[3/4] rounded-2xl" />
          <SmartImage src="/images/articles/elderly-care.webp" alt="Nurse supporting an elderly patient" wrapperClassName="mt-12 aspect-[3/4] rounded-2xl" />
        </Reveal>
      </section>
      <section className="bg-white py-20">
        <div className="container grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-navy p-10 text-white">
            <Target className="h-9 w-9 text-blue-300" aria-hidden />
            <h2 className="mt-5 font-display text-2xl font-bold">Our mission</h2>
            <p className="mt-3 text-lg text-blue-100">To provide safe, compassionate and specialist healthcare that helps every patient live a healthier life.</p>
          </div>
          <div className="rounded-2xl bg-mist p-10">
            <Eye className="h-9 w-9 text-royal" aria-hidden />
            <h2 className="mt-5 font-display text-2xl font-bold text-navy">Our vision</h2>
            <p className="mt-3 text-lg text-slate">To be Sri Lanka’s most trusted hospital for families, known for clinical excellence and the way we make people feel.</p>
          </div>
        </div>
      </section>
      <section className="container py-20">
        <SectionHeading align="center" eyebrow="Our values" title="What guides us every day" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-7 shadow-card ring-1 ring-slate-200/60">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mist text-royal"><v.icon className="h-6 w-6" aria-hidden /></span>
              <h3 className="mt-5 font-display text-lg font-bold text-navy">{v.title}</h3>
              <p className="mt-2 text-slate">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/doctors">Meet our doctors</ButtonLink>
          <ButtonLink to="/facilities" variant="secondary">See our facilities</ButtonLink>
        </div>
      </section>
      <EmergencyBanner />
    </>
  )
}

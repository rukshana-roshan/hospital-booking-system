import { Link, useParams } from 'react-router-dom'
import { CalendarCheck, GraduationCap, Languages, Clock3, Wallet, CalendarDays } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { ButtonLink, DemoNote, Spinner } from '@/components/ui'
import { useDoctor, dayShort, fmtTime } from '@/hooks/useDoctors'
import { serviceBySlug } from '@/data/services'
import { formatMoney, site } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import NotFound from './NotFound'

const week = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

export default function DoctorProfile() {
  const { slug } = useParams()
  const { data: d, isLoading, isError } = useDoctor(slug)
  useDocumentTitle(d ? `${d.fullName}, ${d.specialty}` : 'Doctor profile', d?.bio)
  if (isLoading) return <div className="container"><Spinner label="Loading profile" /></div>
  if (isError || !d) return <NotFound />
  const service = serviceBySlug(d.serviceSlug)
  return (
    <>
      <PageHero title={d.fullName} intro={d.specialty} crumbs={[['Find a Doctor', '/doctors'], [d.fullName]]} />
      <section className="container grid gap-12 py-16 md:py-20 lg:grid-cols-[380px_1fr]">
        <div>
          <SmartImage src={d.imagePath} alt={`Portrait of ${d.fullName}`} position="center 20%" wrapperClassName="aspect-[4/5] rounded-2xl" priority />
          <ButtonLink to={`/book?doctor=${d.slug}`} size="lg" className="mt-6 w-full"><CalendarCheck className="h-5 w-5" aria-hidden />Book with {d.fullName.replace('Dr. ', 'Dr ')}</ButtonLink>
          {site.demoContent && <DemoNote className="mt-4">This is a fictional demonstration profile, not a real clinician.</DemoNote>}
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-navy">About</h2>
          <p className="mt-3 text-lg leading-relaxed text-slate">{d.bio}</p>
          <dl className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              { icon: GraduationCap, label: 'Qualifications', value: d.qualifications },
              { icon: Clock3, label: 'Experience', value: `${d.experienceYears} years` },
              { icon: Languages, label: 'Languages', value: d.languages.join(', ') },
              { icon: Wallet, label: 'Consultation fee', value: formatMoney(d.consultationFee) },
            ].map((x) => (
              <div key={x.label} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mist text-royal"><x.icon className="h-5 w-5" aria-hidden /></span>
                <div><dt className="text-sm text-slate">{x.label}</dt><dd className="font-semibold text-navy">{x.value}</dd></div>
              </div>
            ))}
          </dl>
          <h2 className="mt-12 flex items-center gap-2 font-display text-2xl font-bold text-navy"><CalendarDays className="h-6 w-6 text-royal" aria-hidden />Weekly clinic schedule</h2>
          <ul className="mt-5 grid grid-cols-7 gap-2 text-center text-sm">
            {week.map((day) => {
              const on = d.availableDays.includes(day)
              return (
                <li key={day} className={`rounded-xl px-1 py-4 ring-1 ${on ? 'bg-royal text-white ring-royal' : 'bg-white text-slate ring-slate-200'}`}>
                  <span className="block font-semibold">{dayShort[day]}</span>
                  <span className="mt-1 block text-xs">{on ? 'Clinic' : 'Off'}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 text-slate">Clinic hours: <strong className="text-navy">{fmtTime(d.startTime)} – {fmtTime(d.endTime)}</strong> · {d.slotMinutes}-minute appointments</p>
          {service && <p className="mt-8">Department: <Link to={`/services/${service.slug}`} className="font-semibold text-royal hover:underline">{service.name}</Link></p>}
        </div>
      </section>
    </>
  )
}

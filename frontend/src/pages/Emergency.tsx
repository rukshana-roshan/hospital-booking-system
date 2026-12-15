import { Phone, Siren, AlertTriangle, MapPin, ClipboardList, Ambulance } from 'lucide-react'
import { SmartImage } from '@/components/SmartImage'
import { site, telHref } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const signs = [
  'Chest pain, pressure or tightness', 'Sudden weakness, numbness or drooping of the face, arm or leg', 'Difficulty speaking or understanding speech',
  'Severe difficulty breathing', 'Heavy bleeding that will not stop', 'Seizure, collapse or unconsciousness', 'Severe allergic reaction or swelling of the face or throat', 'Serious burns or injuries',
]

export default function Emergency() {
  useDocumentTitle('Emergency Information', 'Emergency numbers, warning signs and what to expect at the Anaverse Healthcare emergency department, open 24/7.')
  return (
    <>
      <section className="bg-emergency text-white">
        <div className="container grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold"><Siren className="h-4 w-4" aria-hidden />Open 24 hours, every day</p>
            <h1 className="mt-5 font-display text-4xl font-extrabold md:text-5xl">Emergency information</h1>
            <p className="mt-4 max-w-xl text-lg text-red-50">If someone’s life is in danger, call an ambulance immediately. Do not wait to book an appointment.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a href={telHref(site.phones.emergency)} className="rounded-2xl bg-white p-5 text-emergency-700 hover:bg-red-50">
                <span className="text-sm font-semibold">National ambulance (Suwa Seriya)</span>
                <span className="mt-1 flex items-center gap-2 font-display text-4xl font-extrabold"><Phone className="h-7 w-7" aria-hidden />{site.phones.emergency}</span>
              </a>
              <a href={telHref(site.phones.hospitalEmergency)} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/30 hover:bg-white/15">
                <span className="text-sm font-semibold text-red-50">Anaverse emergency department</span>
                <span className="mt-1 flex items-center gap-2 font-display text-2xl font-extrabold"><Phone className="h-6 w-6" aria-hidden />{site.phones.hospitalEmergency}</span>
              </a>
            </div>
          </div>
          <SmartImage src="/images/facilities/ambulance.webp" alt="Anaverse ambulance at the emergency entrance" wrapperClassName="aspect-[4/3] rounded-2xl !bg-red-800" />
        </div>
      </section>
      <section className="container grid gap-10 py-14 md:py-20 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-8 ring-1 ring-slate-200/70">
          <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-navy"><AlertTriangle className="h-6 w-6 text-emergency" aria-hidden />Call for help immediately if you notice</h2>
          <ul className="mt-6 space-y-3">{signs.map((s) => <li key={s} className="flex gap-3 text-lg text-navy"><span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-emergency" aria-hidden />{s}</li>)}</ul>
        </div>
        <div className="space-y-6">
          {[
            { icon: Ambulance, title: 'What happens when you arrive', text: 'A triage nurse assesses you straight away. Patients are seen in order of medical urgency, not arrival time, so the most seriously ill are treated first.' },
            { icon: ClipboardList, title: 'What to bring', text: 'Your NIC or passport, a list of current medicines, any allergies, and recent medical reports. A family member can help share your history.' },
            { icon: MapPin, title: 'How to find us', text: `The emergency entrance is on the ground floor, ${site.address.line1}, ${site.address.line2}. Ambulance and drop-off parking is directly outside.` },
          ].map((c) => (
            <div key={c.title} className="flex gap-5 rounded-2xl bg-white p-6 ring-1 ring-slate-200/70">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emergency-50 text-emergency"><c.icon className="h-6 w-6" aria-hidden /></span>
              <div><h3 className="font-display text-lg font-bold text-navy">{c.title}</h3><p className="mt-1 text-slate">{c.text}</p></div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

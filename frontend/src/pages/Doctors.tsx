import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { DoctorCard } from '@/components/cards'
import { DemoNote, Input, Select } from '@/components/ui'
import { useDoctors } from '@/hooks/useDoctors'
import { site } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Doctors() {
  useDocumentTitle('Find a Doctor', 'Search Anaverse Healthcare specialists by name or speciality and book online.')
  const { data = [] } = useDoctors()
  const [q, setQ] = useState('')
  const [spec, setSpec] = useState('')
  const specialties = useMemo(() => [...new Set(data.map((d) => d.specialty))].sort(), [data])
  const filtered = data.filter((d) =>
    (!spec || d.specialty === spec) &&
    (!q || `${d.fullName} ${d.specialty} ${d.qualifications}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <>
      <PageHero title="Find a doctor" intro="Search our specialists, see when they are available, and book in a few steps." crumbs={[['Find a Doctor']]}>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 grid max-w-3xl gap-3 rounded-2xl bg-white p-3 shadow-lift sm:grid-cols-[1fr_220px]">
          <label className="relative">
            <span className="sr-only">Search by doctor name or condition</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Doctor name or speciality" className="border-transparent bg-canvas pl-12" />
          </label>
          <label><span className="sr-only">Filter by speciality</span>
            <Select value={spec} onChange={(e) => setSpec(e.target.value)} className="border-transparent bg-canvas">
              <option value="">All specialities</option>
              {specialties.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </label>
        </form>
      </PageHero>
      <section className="container py-14 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-slate" aria-live="polite"><strong className="text-navy">{filtered.length}</strong> {filtered.length === 1 ? 'doctor' : 'doctors'} found</p>
          {site.demoContent && <DemoNote>Profiles are fictional demonstration data.</DemoNote>}
        </div>
        {filtered.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((d) => <DoctorCard key={d.slug} d={d} />)}</div>
        ) : (
          <div className="mt-8 rounded-2xl bg-white p-12 text-center ring-1 ring-slate-200">
            <p className="font-display text-xl font-bold text-navy">No doctors match your search</p>
            <button onClick={() => { setQ(''); setSpec('') }} className="mt-4 inline-flex items-center gap-2 font-semibold text-royal hover:underline"><X className="h-4 w-4" aria-hidden />Clear filters</button>
          </div>
        )}
      </section>
    </>
  )
}

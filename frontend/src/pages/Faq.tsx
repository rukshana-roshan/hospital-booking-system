import { ChevronDown } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { ButtonLink } from '@/components/ui'
import { faqGroups } from '@/data/faqs'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Faq() {
  useDocumentTitle('Frequently Asked Questions', 'Answers about appointments, visiting, payments and your patient account.')
  return (
    <>
      <PageHero title="Frequently asked questions" intro="Quick answers about appointments, visiting, payments and your account." crumbs={[['FAQs']]} />
      <section className="container grid gap-12 py-14 md:py-20 lg:grid-cols-[240px_1fr]">
        <nav aria-label="FAQ sections" className="lg:sticky lg:top-32 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {faqGroups.map((g) => <li key={g.title}><a href={`#${slug(g.title)}`} className="block rounded-lg px-3 py-2 font-medium text-navy hover:bg-mist">{g.title}</a></li>)}
          </ul>
        </nav>
        <div className="space-y-12">
          {faqGroups.map((g) => (
            <section key={g.title} id={slug(g.title)} className="scroll-mt-32">
              <h2 className="font-display text-2xl font-bold text-navy">{g.title}</h2>
              <div className="mt-5 divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-slate-200/70">
                {g.items.map((it) => (
                  <details key={it.q} className="group p-5 md:p-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">
                      {it.q}<ChevronDown className="h-5 w-5 shrink-0 text-royal transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <p className="mt-3 text-slate">{it.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="rounded-2xl bg-navy p-8 text-white">
            <p className="font-display text-xl font-bold">Still have a question?</p>
            <p className="mt-1 text-blue-100">Our team is happy to help.</p>
            <ButtonLink to="/contact" variant="light" className="mt-5">Contact us</ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-')

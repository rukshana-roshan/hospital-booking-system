import { useParams } from 'react-router-dom'
import { CalendarDays, Clock3, UserRound } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SmartImage } from '@/components/SmartImage'
import { ArticleCard } from '@/components/cards'
import { ButtonLink } from '@/components/ui'
import { articleBySlug, articles, formatDate } from '@/data/articles'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import NotFound from './NotFound'

export default function ArticleDetail() {
  const { slug } = useParams()
  const a = articleBySlug(slug)
  useDocumentTitle(a?.title ?? 'Article not found', a?.excerpt)
  if (!a) return <NotFound />
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3)
  return (
    <>
      <PageHero title={a.title} intro={a.excerpt} crumbs={[['Health Articles', '/articles'], [a.category]]}>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-200">
          <span className="inline-flex items-center gap-2"><UserRound className="h-4 w-4" aria-hidden />{a.author}</span>
          <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden /><time dateTime={a.date}>{formatDate(a.date)}</time></span>
          <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" aria-hidden />{a.readMinutes} min read</span>
        </p>
      </PageHero>
      <article className="container max-w-3xl py-14 md:py-20">
        <SmartImage src={a.image} alt={a.alt} wrapperClassName="aspect-[16/9] rounded-2xl" priority />
        <div className="mt-10 space-y-6 text-lg leading-[1.8] text-ink/90">
          {a.body.map((b, i) => (
            <div key={i}>
              {b.h && <h2 className="mb-3 mt-10 font-display text-2xl font-bold text-navy">{b.h}</h2>}
              <p className={i === 0 ? 'text-xl text-navy' : ''}>{b.p}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-mist p-6 md:p-8">
          <p className="font-display text-lg font-bold text-navy">Have a concern about your health?</p>
          <p className="mt-1 text-slate">This article is general information. Speak to one of our doctors for advice about your situation.</p>
          <ButtonLink to="/book" className="mt-5">Book an appointment</ButtonLink>
        </div>
      </article>
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="container">
          <h2 className="font-display text-2xl font-bold text-navy">More articles</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">{more.map((m) => <ArticleCard key={m.slug} a={m} />)}</div>
        </div>
      </section>
    </>
  )
}

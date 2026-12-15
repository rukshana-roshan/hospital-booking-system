import { useState } from 'react'
import clsx from 'clsx'
import { PageHero } from '@/components/PageHero'
import { ArticleCard } from '@/components/cards'
import { articles } from '@/data/articles'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Articles() {
  useDocumentTitle('Health News & Articles', 'Practical health advice from Anaverse Healthcare clinicians.')
  const cats = ['All', ...new Set(articles.map((a) => a.category))]
  const [cat, setCat] = useState('All')
  const list = articles.filter((a) => cat === 'All' || a.category === cat)
  const [lead, ...rest] = list
  return (
    <>
      <PageHero title="Health news & articles" intro="Clear, practical guidance from our doctors, nurses and therapists." crumbs={[['Health Articles']]} />
      <section className="container py-14 md:py-20">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={clsx('h-10 rounded-full px-4 text-sm font-semibold ring-1 transition', cat === c ? 'bg-navy text-white ring-navy' : 'bg-white text-navy ring-slate-200 hover:ring-royal')}>{c}</button>
          ))}
        </div>
        {lead && <div className="mt-10"><ArticleCard a={lead} large /></div>}
        <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{rest.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
        <p className="mt-16 border-t border-slate-200 pt-6 text-sm text-slate">Articles provide general health information and are not a substitute for advice from your own doctor.</p>
      </section>
    </>
  )
}

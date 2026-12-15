import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { SmartImage } from './SmartImage'

export function PageHero({ title, intro, crumbs = [], image, imageAlt, children }: {
  title: string; intro?: ReactNode; crumbs?: [string, string?][]; image?: string; imageAlt?: string; children?: ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {image && (
        <>
          <SmartImage src={image} alt={imageAlt ?? ''} priority tone="dark" wrapperClassName="!absolute inset-0 !bg-navy" className="opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" aria-hidden />
        </>
      )}
      <div className="container relative py-16 md:py-24">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-blue-200">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            {crumbs.map(([label, to]) => (
              <li key={label} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                {to ? <Link to={to} className="hover:text-white">{label}</Link> : <span aria-current="page" className="text-white">{label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight md:text-5xl md:leading-[1.1]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-blue-100">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

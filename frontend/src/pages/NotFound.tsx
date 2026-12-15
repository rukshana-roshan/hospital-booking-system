import { Compass } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-mist text-royal"><Compass className="h-10 w-10" aria-hidden /></span>
      <p className="mt-8 font-display text-sm font-bold uppercase tracking-[0.2em] text-royal">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-navy md:text-5xl">We couldn’t find that page</h1>
      <p className="mt-4 max-w-md text-lg text-slate">The page may have moved, or the link may be incorrect. These links may help you find what you need.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">Go to home page</ButtonLink>
        <ButtonLink to="/doctors" variant="secondary">Find a doctor</ButtonLink>
        <ButtonLink to="/contact" variant="secondary">Contact us</ButtonLink>
      </div>
    </section>
  )
}

import type { ReactNode } from 'react'
import { ShieldCheck, CalendarCheck, FileText } from 'lucide-react'
import { SmartImage } from './SmartImage'

export function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="grid min-h-[calc(100vh-116px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <SmartImage src="/images/articles/elderly-care.webp" alt="" tone="dark" wrapperClassName="!absolute inset-0 !bg-navy" className="opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/30" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <h2 className="font-display text-3xl font-bold">Your health, organised in one place</h2>
          <ul className="mt-6 space-y-3 text-blue-100">
            <li className="flex gap-3"><CalendarCheck className="h-5 w-5 text-blue-300" aria-hidden />See and manage all your appointments</li>
            <li className="flex gap-3"><FileText className="h-5 w-5 text-blue-300" aria-hidden />Booking references and visit details</li>
            <li className="flex gap-3"><ShieldCheck className="h-5 w-5 text-blue-300" aria-hidden />Protected with secure, encrypted sign-in</li>
          </ul>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-14 md:px-10">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl font-bold text-navy md:text-4xl">{title}</h1>
          <p className="mt-2 text-lg text-slate">{intro}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  )
}

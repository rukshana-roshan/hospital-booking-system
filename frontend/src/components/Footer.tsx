import { Link } from 'react-router-dom'
import { Phone, MapPin, Mail, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react'
import { Logo } from './Logo'
import { site, telHref } from '@/lib/config'
import { services } from '@/data/services'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-navy text-blue-100">
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-blue-200">{site.tagline} Compassionate, specialist-led care for families across Sri Lanka.</p>
          <div className="mt-6 flex gap-2">
            {[{ I: Facebook, l: 'Facebook', h: site.social.facebook }, { I: Instagram, l: 'Instagram', h: site.social.instagram }, { I: Linkedin, l: 'LinkedIn', h: site.social.linkedin }, { I: Youtube, l: 'YouTube', h: site.social.youtube }].map(({ I, l, h }) => (
              <a key={l} href={h} aria-label={l} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-blue-100 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"><I className="h-[18px] w-[18px]" aria-hidden /></a>
            ))}
          </div>
        </div>
        <FooterCol title="Hospital" links={[['About us', '/about'], ['Find a doctor', '/doctors'], ['Facilities', '/facilities'], ['Health articles', '/articles'], ['FAQs', '/faq'], ['Emergency information', '/emergency']]} />
        <FooterCol title="Services" links={services.slice(0, 6).map((s) => [s.name, `/services/${s.slug}`] as [string, string]).concat([['All services', '/services']])} />
        <div>
          <h2 className="font-display text-base font-bold text-white">Contact</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem]">
            <li className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-sky" aria-hidden /><span>{site.address.line1}, {site.address.line2}, {site.address.country}</span></li>
            <li className="flex gap-3"><Phone className="mt-1 h-5 w-5 shrink-0 text-sky" aria-hidden /><a className="hover:text-white" href={telHref(site.phones.general)}>{site.phones.general}</a></li>
            <li className="flex gap-3"><Mail className="mt-1 h-5 w-5 shrink-0 text-sky" aria-hidden /><a className="hover:text-white" href={`mailto:${site.email.general}`}>{site.email.general}</a></li>
          </ul>
          <a href={telHref(site.phones.hospitalEmergency)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emergency px-4 py-3 font-semibold text-white hover:bg-emergency-700">
            <Phone className="h-4 w-4 shrink-0" aria-hidden /><span className="whitespace-nowrap">Emergency {site.phones.hospitalEmergency}</span>
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-sm text-blue-200 md:flex-row md:items-center md:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p className="flex gap-6"><Link to="/privacy" className="hover:text-white">Privacy Policy</Link><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="font-display text-base font-bold text-white">{title}</h2>
      <ul className="mt-5 space-y-3 text-[0.95rem]">
        {links.map(([l, h]) => <li key={h}><Link to={h} className="hover:text-white">{l}</Link></li>)}
      </ul>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Phone, Clock, Mail, UserRound, LogOut, LayoutDashboard } from 'lucide-react'
import clsx from 'clsx'
import { Logo } from './Logo'
import { ButtonLink } from './ui'
import { site, telHref } from '@/lib/config'
import { useAuth, homeFor } from '@/lib/auth'
import { useT, type MessageKey } from '@/i18n'

const links: { to: string; key: MessageKey }[] = [
  { to: '/', key: 'nav.home' }, { to: '/about', key: 'nav.about' }, { to: '/services', key: 'nav.services' },
  { to: '/doctors', key: 'nav.doctors' }, { to: '/facilities', key: 'nav.facilities' },
  { to: '/articles', key: 'nav.articles' }, { to: '/contact', key: 'nav.contact' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const t = useT()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() } }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-navy text-[0.85rem] text-blue-100 md:block">
        <div className="container flex h-10 items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" aria-hidden />Emergency & pharmacy open 24/7</span>
            <a href={`mailto:${site.email.general}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="h-4 w-4" aria-hidden />{site.email.general}</a>
          </div>
          <a href={telHref(site.phones.hospitalEmergency)} className="inline-flex items-center gap-2 font-semibold text-white hover:underline">
            <Phone className="h-4 w-4" aria-hidden />Emergency: {site.phones.hospitalEmergency}
          </a>
        </div>
      </div>
      <div className="border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container flex h-[76px] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.to === '/'}
                    className={({ isActive }) => clsx('relative rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors hover:text-royal focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal',
                      isActive ? 'text-royal after:absolute after:inset-x-3 after:-bottom-[19px] after:h-[3px] after:rounded-full after:bg-royal' : 'text-navy')}>
                    {t(l.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link to={homeFor(user.role)} className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-navy hover:bg-mist">
                  <LayoutDashboard className="h-4 w-4" aria-hidden />{t('auth.dashboard')}
                </Link>
                <button onClick={logout} className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate hover:bg-mist hover:text-navy">
                  <LogOut className="h-4 w-4" aria-hidden /><span className="sr-only">{t('auth.logout')}</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-navy hover:bg-mist">
                <UserRound className="h-4 w-4" aria-hidden />{t('auth.login')}
              </Link>
            )}
            <ButtonLink to="/book" size="sm" className="h-11">{t('cta.book')}</ButtonLink>
          </div>
          <button ref={toggleRef} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-navy hover:bg-mist lg:hidden">
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-76px)] overflow-y-auto border-b border-slate-200 bg-white lg:hidden">
            <ul className="container flex flex-col py-4">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => clsx('flex h-14 items-center border-b border-slate-100 text-lg font-semibold', isActive ? 'text-royal' : 'text-navy')}>
                    {t(l.key)}
                  </NavLink>
                </li>
              ))}
              <li className="mt-4">
                {user
                  ? <Link to={homeFor(user.role)} className="flex h-12 items-center gap-2 text-lg font-semibold text-navy"><LayoutDashboard className="h-5 w-5" />{t('auth.dashboard')}</Link>
                  : <Link to="/login" className="flex h-12 items-center gap-2 text-lg font-semibold text-navy"><UserRound className="h-5 w-5" />{t('auth.login')}</Link>}
              </li>
              <li className="mt-3 grid gap-3">
                <ButtonLink to="/book" size="lg">{t('cta.book')}</ButtonLink>
                <a href={telHref(site.phones.hospitalEmergency)} className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-emergency-50 font-semibold text-emergency-700">
                  <Phone className="h-5 w-5" aria-hidden />Emergency {site.phones.hospitalEmergency}
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

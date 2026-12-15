import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col bg-canvas print:bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-royal focus:shadow-lift">Skip to main content</a>
      {import.meta.env.VITE_DEMO === '1' && (
        <div className="bg-amber-100 px-4 py-2 print:hidden text-center text-sm text-amber-900">Preview mode: bookings and logins run in your browser only and reset on reload. Try <strong>patient@anaverse.lk</strong> / <strong>Demo@12345</strong> or <strong>admin@anaverse.lk</strong> / <strong>Admin@12345</strong>.</div>
      )}
      <div className="print:hidden"><Header /></div>
      <main id="main" className="flex-1"><Outlet /></main>
      <div className="print:hidden"><Footer /></div>
    </div>
  )
}

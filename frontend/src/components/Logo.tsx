import { Link } from 'react-router-dom'
import { site } from '@/lib/config'
import clsx from 'clsx'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal" aria-label={`${site.name} home`}>
      <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="10" fill={light ? '#fff' : '#1645D7'} />
        <path d="M17 8.5h6v8.5h8.5v6H23v8.5h-6V23H8.5v-6H17z" fill={light ? '#1645D7' : '#fff'} />
        <circle cx="31" cy="9" r="3" fill={light ? '#3975ED' : '#7FA6F5'} />
      </svg>
      <span className="leading-none">
        <span className={clsx('block font-display text-[1.2rem] font-extrabold tracking-tight', light ? 'text-white' : 'text-navy')}>Anaverse</span>
        <span className={clsx('mt-1 block text-[0.68rem] font-semibold uppercase tracking-[0.22em]', light ? 'text-blue-200' : 'text-royal')}>Healthcare</span>
      </span>
    </Link>
  )
}

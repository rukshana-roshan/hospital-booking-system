/**
 * Lightweight translation layer. English ships today; Tamil (ta) and Sinhala (si)
 * dictionaries can be filled in without touching components — add keys, then
 * call setLocale('ta') from a language switcher.
 */
import { useSyncExternalStore } from 'react'

export type Locale = 'en' | 'ta' | 'si'

const en = {
  'nav.home': 'Home', 'nav.about': 'About', 'nav.services': 'Services', 'nav.doctors': 'Doctors',
  'nav.facilities': 'Facilities', 'nav.articles': 'Health Articles', 'nav.contact': 'Contact',
  'cta.book': 'Book Appointment', 'cta.emergency': 'Emergency',
  'auth.login': 'Patient Login', 'auth.logout': 'Sign out', 'auth.dashboard': 'My Dashboard',
} as const

export type MessageKey = keyof typeof en
const dictionaries: Record<Locale, Partial<Record<MessageKey, string>>> = { en, ta: {}, si: {} }

let current: Locale = (localStorageGet('av-locale') as Locale) || 'en'
const listeners = new Set<() => void>()

export function setLocale(l: Locale) {
  current = l
  try { localStorage.setItem('av-locale', l) } catch { /* storage unavailable */ }
  document.documentElement.lang = l
  listeners.forEach((f) => f())
}

export function useT() {
  const locale = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, () => current)
  return (key: MessageKey) => dictionaries[locale][key] ?? en[key]
}

function localStorageGet(k: string) {
  try { return localStorage.getItem(k) } catch { return null }
}

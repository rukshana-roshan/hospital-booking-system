import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Doctor, Slot } from '@/lib/types'
import { demoDoctors } from '@/data/doctors'

/** Doctors come from the API; the bundled demo list is shown instantly and if the API is unreachable. */
export function useDoctors() {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: async () => {
      try { return await api<Doctor[]>('/api/doctors') } catch { return demoDoctors }
    },
    placeholderData: demoDoctors,
    staleTime: 5 * 60_000,
  })
}

export function useDoctor(slug?: string) {
  return useQuery({
    queryKey: ['doctors', slug],
    enabled: !!slug,
    queryFn: async () => {
      try { return await api<Doctor>(`/api/doctors/${slug}`) } catch (e) {
        const local = demoDoctors.find((d) => d.slug === slug)
        if (local) return local
        throw e
      }
    },
    retry: false,
  })
}

export function useSlots(slug?: string, date?: string) {
  return useQuery({
    queryKey: ['slots', slug, date],
    enabled: !!slug && !!date,
    queryFn: () => api<Slot[]>(`/api/doctors/${slug}/slots?date=${date}`),
    staleTime: 15_000,
  })
}

export const dayShort: Record<string, string> = {
  MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu', FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun',
}

export function availabilityText(d: Doctor) {
  return `${d.availableDays.map((x) => dayShort[x]).join(', ')} · ${fmtTime(d.startTime)} – ${fmtTime(d.endTime)}`
}

export function fmtTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const ap = h >= 12 ? 'pm' : 'am'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`
}

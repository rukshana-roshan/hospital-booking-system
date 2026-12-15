/**
 * Hospital-wide settings. Edit this one file to rebrand the site:
 * name, phone numbers, address, hours, currency and headline statistics.
 */
export const site = {
  name: 'Anaverse Healthcare',
  shortName: 'Anaverse',
  tagline: 'Exceptional Care. Healthier Lives.',
  url: 'https://www.anaverse.lk',
  currency: { code: 'LKR', locale: 'en-LK' },
  timezone: 'Asia/Colombo',
  phones: {
    emergency: '1990', // Suwa Seriya national ambulance service (Sri Lanka)
    hospitalEmergency: '+94 11 200 0000',
    general: '+94 11 200 0100',
    appointments: '+94 11 200 0200',
    whatsapp: '+94 77 200 0300',
  },
  email: { general: 'hello@anaverse.lk', appointments: 'appointments@anaverse.lk' },
  address: { line1: '125 Galle Road', line2: 'Colombo 03', country: 'Sri Lanka' },
  mapQuery: 'Galle Road, Colombo 03, Sri Lanka',
  hours: [
    { label: 'Emergency & Ambulance', value: 'Open 24 hours, every day' },
    { label: 'Outpatient Clinics', value: 'Mon–Sat, 8:00 am – 8:00 pm' },
    { label: 'Pharmacy', value: 'Open 24 hours, every day' },
    { label: 'Laboratory', value: 'Mon–Sun, 6:30 am – 10:00 pm' },
  ],
  social: { facebook: '#', instagram: '#', linkedin: '#', youtube: '#' },
  /**
   * SAMPLE figures for demonstration. Replace with verified hospital data
   * and set `isSample` to false before launch.
   */
  stats: {
    isSample: true,
    items: [
      { value: '120+', label: 'Specialist doctors' },
      { value: '85k', label: 'Patients served yearly' },
      { value: '240', label: 'Inpatient rooms' },
      { value: '96%', label: 'Patient satisfaction' },
    ],
  },
  /** Fictional doctors, testimonials and stats are labelled while this is true. */
  demoContent: true,
} as const

export function formatMoney(amount: number) {
  return new Intl.NumberFormat(site.currency.locale, {
    style: 'currency', currency: site.currency.code, maximumFractionDigits: 0,
  }).format(amount)
}

export const telHref = (n: string) => `tel:${n.replace(/[^+\d]/g, '')}`

/** Today's date as YYYY-MM-DD in the visitor's local time zone */
export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

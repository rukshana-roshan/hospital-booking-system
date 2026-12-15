import { PageHero } from '@/components/PageHero'
import { site } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string[] }[] }) {
  useDocumentTitle(title)
  return (
    <>
      <PageHero title={title} intro={`Last updated ${updated}`} crumbs={[[title]]} />
      <article className="container max-w-3xl py-14 md:py-20">
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">This template is provided as a starting point. Please have it reviewed by a qualified legal adviser in Sri Lanka before publishing.</p>
        {sections.map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="font-display text-2xl font-bold text-navy">{s.h}</h2>
            {s.p.map((p, i) => <p key={i} className="mt-3 text-lg leading-relaxed text-slate">{p}</p>)}
          </section>
        ))}
        <p className="mt-12 text-slate">Questions? Contact us at <a href={`mailto:${site.email.general}`} className="font-semibold text-royal">{site.email.general}</a>.</p>
      </article>
    </>
  )
}

export function Privacy() {
  return <LegalPage title="Privacy Policy" updated="14 December 2026" sections={[
    { h: 'Who we are', p: [`${site.name} (“we”, “us”) operates this website and the online appointment service. We are committed to protecting your personal information in line with Sri Lanka’s Personal Data Protection Act, No. 9 of 2022.`] },
    { h: 'Information we collect', p: ['When you register, book an appointment or contact us, we collect your name, email address, phone number and any details you choose to share, such as the reason for your visit.', 'We also record basic technical information needed to keep the website secure, such as sign-in session cookies.'] },
    { h: 'How we use your information', p: ['To manage appointments, contact you about your care, respond to enquiries and improve our services. We do not sell your personal information.'] },
    { h: 'Payments', p: ['Card payments are handled by PayHere. Your card details are entered on PayHere’s secure page and are not sent to or stored by us. We keep only the payment result, amount, and the last four digits of the card for your records.'] },
    { h: 'Cookies', p: ['We use a single essential, HTTP-only cookie to keep you signed in. It cannot be read by other websites and is removed when you sign out.'] },
    { h: 'Security', p: ['Passwords are stored using strong one-way encryption (bcrypt). Access to patient information is restricted by role to staff involved in your care.'] },
    { h: 'Your rights', p: ['You may request access to, correction of, or deletion of your personal information by contacting us. We will respond within the time required by law.'] },
  ]} />
}

export function Terms() {
  return <LegalPage title="Terms and Conditions" updated="14 December 2026" sections={[
    { h: 'Using this website', p: ['By using this website you agree to these terms. Information on this site is for general purposes and does not replace professional medical advice.'] },
    { h: 'Appointments', p: ['Online bookings are requests until confirmed by our team. Please arrive 15 minutes early. If you cannot attend, cancel through your dashboard or call us so the slot can be offered to another patient.'] },
    { h: 'Fees and payment', p: ['Online bookings are confirmed only after the consultation fee is paid by card. Card payments are processed by our payment provider, PayHere; we do not receive or store card numbers. Your slot is held for 15 minutes while you pay. Additional investigations or treatment are charged separately at the hospital.', 'If you cancel a paid appointment, the refund is returned to the card used, in line with our refund policy.'] },
    { h: 'Emergencies', p: ['Do not use online booking or the contact form for emergencies. Call 1990 or go to the nearest emergency department.'] },
    { h: 'Your account', p: ['Keep your password confidential. You are responsible for activity on your account. We may suspend accounts that are misused.'] },
    { h: 'Liability', p: ['We take care to keep information accurate but cannot guarantee it is complete or current. To the extent permitted by law, we are not liable for loss arising from use of this website.'] },
  ]} />
}

export interface Article {
  slug: string; title: string; category: string; excerpt: string; image: string; alt: string
  author: string; date: string; readMinutes: number
  body: { h?: string; p: string }[]
}

/** General health information for education only; not a substitute for advice from your own doctor. */
export const articles: Article[] = [
  {
    slug: 'everyday-habits-for-a-healthier-heart', title: 'Everyday habits for a healthier heart', category: 'Heart Health',
    excerpt: 'Small, steady changes to how you eat, move and rest can lower your risk of heart disease over time.',
    image: '/images/articles/heart-health.webp', alt: 'Doctor checking an older man’s blood pressure in clinic',
    author: 'Cardiology Team', date: '2026-11-28', readMinutes: 5,
    body: [
      { p: 'Heart disease often develops quietly over many years. The encouraging news is that the habits that protect your heart are simple, and they work best when they become part of everyday life.' },
      { h: 'Know your numbers', p: 'Blood pressure, cholesterol and blood sugar are the three measurements that tell your doctor most about your heart risk. Adults over 40 should have them checked at least once a year, or more often if they are already on treatment.' },
      { h: 'Move a little, often', p: 'Aim for around 150 minutes of moderate activity a week, such as brisk walking. Splitting this into 20–30 minutes most days is easier to maintain than occasional long sessions.' },
      { h: 'Rethink salt and sugar', p: 'Much of the salt we eat comes from processed foods, sauces and snacks. Cooking at home, tasting before adding salt, and choosing water or plain tea over sweet drinks all add up.' },
      { h: 'When to seek help', p: 'Chest pain, pressure or tightness, especially with breathlessness, sweating or pain spreading to the arm or jaw, is an emergency. Call 1990 or go to the nearest emergency department straight away.' },
    ],
  },
  {
    slug: 'building-a-balanced-sri-lankan-plate', title: 'Building a balanced plate with local foods', category: 'Nutrition',
    excerpt: 'Rice and curry can be part of a healthy diet. The secret is in the proportions on your plate.',
    image: '/images/articles/nutrition.webp', alt: 'Colourful plate of vegetables, lentils and a modest portion of rice',
    author: 'Clinical Nutrition Team', date: '2026-11-14', readMinutes: 4,
    body: [
      { p: 'Healthy eating does not mean giving up familiar meals. Small changes to portion size and balance make a meaningful difference.' },
      { h: 'Half the plate: vegetables', p: 'Fill half your plate with vegetables and leafy greens such as gotukola, mukunuwenna or beans. They add fibre and nutrients while keeping meals filling.' },
      { h: 'A quarter: protein', p: 'Fish, chicken, eggs, dhal and other pulses are good sources of protein. Grilling or curry with less oil is a lighter option than deep-frying.' },
      { h: 'A quarter: rice or bread', p: 'Choose red or brown rice where possible and keep portions to roughly a quarter of the plate. This helps steady blood sugar.' },
    ],
  },
  {
    slug: 'caring-for-older-parents-at-home', title: 'Caring for older parents at home', category: 'Elderly Care',
    excerpt: 'Practical ways to keep older family members safe, independent and connected.',
    image: '/images/articles/elderly-care.webp', alt: 'Nurse walking alongside an elderly woman using a walking frame',
    author: 'Geriatric Care Team', date: '2026-10-30', readMinutes: 6,
    body: [
      { p: 'Many families in Sri Lanka care for parents and grandparents at home. With a little planning, home can remain the safest and happiest place to be.' },
      { h: 'Prevent falls', p: 'Good lighting, removing loose mats, adding grab rails in the bathroom and wearing well-fitting footwear all reduce the risk of falls.' },
      { h: 'Keep medicines organised', p: 'A weekly pill organiser and an up-to-date list of medicines help avoid missed or double doses. Bring the list to every appointment.' },
      { h: 'Stay connected', p: 'Loneliness affects health. Regular visits, phone calls and community activities support both mood and memory.' },
    ],
  },
  {
    slug: 'childhood-vaccinations-what-parents-should-know', title: 'Childhood vaccinations: what parents should know', category: 'Child Health',
    excerpt: 'How vaccines protect your child, what to expect on the day, and how to manage mild side effects.',
    image: '/images/articles/paediatrics.webp', alt: 'Paediatric nurse preparing to vaccinate a calm toddler held by a parent',
    author: 'Paediatrics Team', date: '2026-10-12', readMinutes: 4,
    body: [
      { p: 'Vaccines train the immune system to recognise serious infections before your child meets them. Following the national schedule gives the best protection.' },
      { h: 'On the day', p: 'Bring your child’s health development record. Holding your child close and offering a feed or a favourite toy helps them settle.' },
      { h: 'Afterwards', p: 'Mild fever, fussiness or a sore spot are common and usually settle within a day or two. Contact your doctor if your child is very unwell or you are worried.' },
    ],
  },
  {
    slug: 'when-to-go-to-the-emergency-department', title: 'When should you go to the emergency department?', category: 'Emergency',
    excerpt: 'Knowing the warning signs that need urgent care can save precious time.',
    image: '/images/facilities/emergency-department.webp', alt: 'Emergency department entrance with clear signage',
    author: 'Emergency Care Team', date: '2026-09-26', readMinutes: 3,
    body: [
      { p: 'Some symptoms need immediate medical attention. If in doubt, it is always better to be checked.' },
      { h: 'Call 1990 or come in immediately for', p: 'Chest pain, sudden weakness or numbness of the face, arm or leg, difficulty speaking, severe breathing difficulty, heavy bleeding, a seizure, or a serious injury.' },
      { h: 'What to bring', p: 'Your identity card, a list of medicines and any recent reports. A family member can help share your medical history.' },
    ],
  },
  {
    slug: 'staying-active-after-joint-surgery', title: 'Staying active after joint surgery', category: 'Rehabilitation',
    excerpt: 'A steady, guided return to movement is the key to a strong recovery.',
    image: '/images/services/physiotherapy.webp', alt: 'Physiotherapist supporting a patient walking between parallel bars',
    author: 'Physiotherapy Team', date: '2026-09-08', readMinutes: 5,
    body: [
      { p: 'Movement is medicine after joint surgery. Your physiotherapist will tailor a programme to your operation and your goals.' },
      { h: 'Start early, go gently', p: 'Most patients begin simple exercises within a day of surgery. Little and often is safer than doing too much at once.' },
      { h: 'Listen to your body', p: 'Some discomfort is expected. Sharp pain, increasing swelling, redness or fever should be reported to your care team.' },
    ],
  },
]

export const articleBySlug = (slug?: string) => articles.find((a) => a.slug === slug)

export function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

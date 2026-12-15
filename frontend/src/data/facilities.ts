export interface Facility { slug: string; name: string; image: string; alt: string; text: string; points: string[] }

export const facilities: Facility[] = [
  { slug: 'icu', name: 'Intensive Care Unit', image: '/images/facilities/icu.webp', alt: 'Intensive care bay with patient monitors and a nurse at the bedside',
    text: 'A 20-bed critical care unit with one-to-one nursing for the most unwell patients.', points: ['Continuous monitoring', 'Ventilator support', 'Intensivist on site 24/7'] },
  { slug: 'vip-rooms', name: 'VIP Patient Suites', image: '/images/facilities/vip-room.webp', alt: 'Spacious private hospital suite with a lounge chair and large window',
    text: 'Private suites with a lounge area for family, quiet surroundings and dedicated nursing.', points: ['Family lounge', 'Personal care coordinator', 'Menu choices'] },
  { slug: 'operating-theatres', name: 'Operating Theatres', image: '/images/facilities/operating-theatre.webp', alt: 'Modern operating theatre with surgical lights and anaesthesia equipment',
    text: 'Six laminar-airflow theatres for general, orthopaedic, obstetric and day-case surgery.', points: ['Laminar airflow', 'Integrated imaging', 'Dedicated recovery bays'] },
  { slug: 'laboratory', name: 'Diagnostic Laboratory', image: '/images/facilities/laboratory.webp', alt: 'Laboratory scientist working with automated analysers',
    text: 'Automated haematology, chemistry and microbiology with daily quality control.', points: ['Same-day routine results', 'Online reports', 'Early-morning collection'] },
  { slug: 'mri-ct', name: 'MRI & CT Scanning', image: '/images/facilities/mri-ct.webp', alt: 'MRI scanner in a bright imaging suite',
    text: 'High-field MRI and multi-slice CT, reported by consultant radiologists.', points: ['24/7 emergency CT', 'Comfortable wide-bore scanner', 'Reports within 24 hours'] },
  { slug: 'ambulance', name: 'Ambulance Services', image: '/images/facilities/ambulance.webp', alt: 'Hospital ambulance parked at the emergency entrance',
    text: 'Equipped ambulances with trained paramedics for emergencies and inter-hospital transfers.', points: ['Available 24/7', 'Cardiac monitoring on board', 'Direct handover to the ED'] },
  { slug: 'inpatient-rooms', name: 'Inpatient Rooms', image: '/images/facilities/inpatient-room.webp', alt: 'Bright single inpatient room with an adjustable bed and window',
    text: 'Single and shared rooms designed for rest, with nurse call and en-suite bathrooms.', points: ['Adjustable beds', 'En-suite bathrooms', 'Visitor-friendly hours'] },
  { slug: 'consultation-rooms', name: 'Specialist Consultation Rooms', image: '/images/facilities/consultation-room.webp', alt: 'Calm consultation room with a desk, examination couch and natural light',
    text: 'Private, accessible consultation rooms in every specialist clinic.', points: ['Wheelchair accessible', 'Private and quiet', 'Digital records at the desk'] },
  { slug: 'pharmacy', name: '24-Hour Pharmacy', image: '/images/facilities/pharmacy.webp', alt: 'Hospital pharmacy counter with organised medicine shelves',
    text: 'On-site pharmacy open around the clock, with pharmacist counselling.', points: ['Open 24 hours', 'Medicine reviews', 'Large-print labels'] },
]

/** The six shown on the home page */
export const featuredFacilities = facilities.slice(0, 6)

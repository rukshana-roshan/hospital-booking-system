import type { LucideIcon } from 'lucide-react'
import { Stethoscope, HeartPulse, Baby, Smile, Siren, ScanLine, FlaskConical, Pill, Bone, HeartHandshake, Activity, Sparkles } from 'lucide-react'

export interface Service {
  slug: string; name: string; icon: LucideIcon; image: string; imageAlt: string
  summary: string; intro: string
  treats: string[]; expect: { title: string; text: string }[]
}

export const services: Service[] = [
  {
    slug: 'general-medicine', name: 'General Medicine', icon: Stethoscope,
    image: '/images/services/general-medicine.webp', imageAlt: 'Physician listening to a patient’s chest with a stethoscope during a check-up',
    summary: 'Everyday health concerns, check-ups and long-term conditions managed by experienced physicians.',
    intro: 'Our general physicians are usually the first doctor you see. They diagnose new symptoms, manage long-term conditions, and coordinate referrals so your care stays joined up.',
    treats: ['Fever, infections and flu-like illness', 'Diabetes and thyroid conditions', 'High blood pressure and cholesterol', 'Annual health screening', 'Fatigue, weight change and general wellbeing'],
    expect: [
      { title: 'Unhurried consultation', text: 'A full history and examination, with time for your questions.' },
      { title: 'Same-day tests', text: 'Blood tests and ECGs can often be done during the same visit.' },
      { title: 'A clear plan', text: 'You leave with written advice, prescriptions and follow-up dates.' },
    ],
  },
  {
    slug: 'cardiology', name: 'Cardiology', icon: HeartPulse,
    image: '/images/services/cardiology.webp', imageAlt: 'Cardiologist explaining an ECG trace to a middle-aged patient',
    summary: 'Assessment and treatment of heart and circulation conditions, from risk screening to rhythm care.',
    intro: 'The cardiology unit combines consultant review with on-site ECG, echocardiography and stress testing, so most heart assessments can be completed in one visit.',
    treats: ['Chest pain and breathlessness', 'Palpitations and irregular heart rhythm', 'Heart failure', 'High cardiovascular risk', 'Follow-up after heart attack or stenting'],
    expect: [
      { title: 'Heart risk review', text: 'Blood pressure, cholesterol, family history and lifestyle assessed together.' },
      { title: 'On-site diagnostics', text: 'ECG, echocardiogram and treadmill testing in the same department.' },
      { title: 'Shared decisions', text: 'Treatment options explained plainly, including medicines and procedures.' },
    ],
  },
  {
    slug: 'paediatrics', name: 'Paediatrics', icon: Baby,
    image: '/images/services/paediatrics.webp', imageAlt: 'Paediatrician gently examining a smiling young child seated on a parent’s lap',
    summary: 'Gentle, family-centred care for newborns, children and adolescents.',
    intro: 'Children are not small adults. Our paediatric team, clinic rooms and ward are designed around younger patients and the parents who care for them.',
    treats: ['Newborn checks and growth monitoring', 'Childhood vaccinations', 'Asthma and allergies', 'Fever and infections', 'Developmental concerns'],
    expect: [
      { title: 'Child-friendly rooms', text: 'Calm, colourful consultation spaces and a dedicated waiting area.' },
      { title: 'Parents involved', text: 'You stay with your child and are part of every decision.' },
      { title: 'Vaccination records', text: 'Schedules tracked and reminders sent for upcoming doses.' },
    ],
  },
  {
    slug: 'dental-care', name: 'Dental Care', icon: Smile,
    image: '/images/services/dental-care.webp', imageAlt: 'Dentist examining a relaxed patient in a modern dental chair',
    summary: 'Preventive, restorative and cosmetic dentistry for the whole family.',
    intro: 'From a routine clean to restorative work, our dental clinic focuses on comfort, clear explanations and protecting your natural teeth for life.',
    treats: ['Check-ups and cleaning', 'Fillings and root canal treatment', 'Crowns and bridges', 'Gum disease', 'Children’s dentistry'],
    expect: [
      { title: 'Digital X-rays', text: 'Lower-dose imaging with results shown to you on screen.' },
      { title: 'Comfort first', text: 'Local anaesthesia and a pace that suits you.' },
      { title: 'Transparent costs', text: 'A written estimate before any treatment begins.' },
    ],
  },
  {
    slug: 'emergency-care', name: 'Emergency Care', icon: Siren,
    image: '/images/facilities/emergency-department.webp', imageAlt: 'Emergency department team moving a patient on a trolley into a treatment bay',
    summary: 'A fully staffed emergency department, open 24 hours a day, every day.',
    intro: 'Our emergency department is staffed by emergency physicians and nurses around the clock, with immediate access to imaging, laboratory, theatres and intensive care.',
    treats: ['Chest pain and suspected stroke', 'Serious injuries and fractures', 'Breathing difficulty', 'High fever in children', 'Severe allergic reactions'],
    expect: [
      { title: 'Triage on arrival', text: 'A nurse assesses you immediately so the most urgent patients are seen first.' },
      { title: 'Rapid diagnostics', text: 'CT, X-ray and urgent blood tests available 24/7.' },
      { title: 'Seamless admission', text: 'Direct transfer to ICU, theatre or a ward when needed.' },
    ],
  },
  {
    slug: 'radiology', name: 'Radiology', icon: ScanLine,
    image: '/images/facilities/mri-ct.webp', imageAlt: 'Modern MRI scanner in a bright imaging suite',
    summary: 'MRI, CT, ultrasound, digital X-ray and mammography with specialist reporting.',
    intro: 'Our imaging department provides the scans your doctor needs, reported by consultant radiologists, with results shared securely with your care team.',
    treats: ['MRI of brain, spine and joints', 'CT scans including angiography', 'Ultrasound and Doppler studies', 'Digital X-ray', 'Mammography'],
    expect: [
      { title: 'Preparation guidance', text: 'Clear instructions before your scan, including fasting if needed.' },
      { title: 'Comfortable scanning', text: 'Radiographers explain each step and stay in contact throughout.' },
      { title: 'Timely reports', text: 'Most routine reports are ready within 24 hours.' },
    ],
  },
  {
    slug: 'laboratory-services', name: 'Laboratory Services', icon: FlaskConical,
    image: '/images/facilities/laboratory.webp', imageAlt: 'Laboratory scientist analysing samples beside an automated analyser',
    summary: 'Accurate blood, urine and pathology testing with fast turnaround.',
    intro: 'The hospital laboratory runs routine and specialist tests on automated analysers with daily quality checks, so your doctor can act quickly on reliable results.',
    treats: ['Full blood count and chemistry', 'Diabetes and lipid profiles', 'Thyroid and hormone tests', 'Microbiology cultures', 'Histopathology'],
    expect: [
      { title: 'Walk-in sample collection', text: 'Collection opens early for fasting tests.' },
      { title: 'Online results', text: 'Reports available in your patient dashboard when ready.' },
      { title: 'Doctor review', text: 'Abnormal results are flagged to your treating doctor.' },
    ],
  },
  {
    slug: 'pharmacy', name: 'Pharmacy', icon: Pill,
    image: '/images/facilities/pharmacy.webp', imageAlt: 'Pharmacist explaining a prescription to a patient at the hospital pharmacy counter',
    summary: 'A 24-hour pharmacy with pharmacist advice on every prescription.',
    intro: 'Our pharmacists check each prescription for safety and take time to explain how and when to take your medicines.',
    treats: ['Outpatient and discharge prescriptions', 'Medicine reviews for older adults', 'Advice on side effects and interactions', 'Chronic medication refills', 'Vaccines and travel health'],
    expect: [
      { title: 'Safety check', text: 'Every prescription is reviewed against your allergies and other medicines.' },
      { title: 'Clear labels', text: 'Large-print dosing instructions on request.' },
      { title: 'Open all night', text: 'Collect medicines at any hour after an emergency visit.' },
    ],
  },
  {
    slug: 'orthopaedics', name: 'Orthopaedics', icon: Bone,
    image: '/images/services/orthopaedics.webp', imageAlt: 'Orthopaedic surgeon examining a patient’s knee in clinic',
    summary: 'Care for bones, joints, muscles and sports injuries, including joint replacement.',
    intro: 'Our orthopaedic surgeons treat everything from sprains to complex fractures and joint replacement, working closely with physiotherapy for a full recovery.',
    treats: ['Fractures and sprains', 'Knee and hip arthritis', 'Back and neck pain', 'Sports injuries', 'Joint replacement surgery'],
    expect: [
      { title: 'Imaging on site', text: 'X-ray and MRI arranged the same day where possible.' },
      { title: 'Conservative first', text: 'Non-surgical options are explored before surgery is recommended.' },
      { title: 'Rehabilitation plan', text: 'Physiotherapy begins early and continues after discharge.' },
    ],
  },
  {
    slug: 'maternity-care', name: 'Maternity Care', icon: HeartHandshake,
    image: '/images/services/maternity-care.webp', imageAlt: 'Obstetrician performing an ultrasound for an expectant mother',
    summary: 'Antenatal, delivery and postnatal care in a calm, supportive environment.',
    intro: 'From your first scan to the weeks after birth, our obstetric and midwifery team supports you and your baby with continuity and care.',
    treats: ['Antenatal check-ups and scans', 'Normal and assisted delivery', 'Caesarean section', 'Higher-risk pregnancy care', 'Postnatal and breastfeeding support'],
    expect: [
      { title: 'Birth planning', text: 'Your preferences discussed and recorded well before your due date.' },
      { title: 'Private suites', text: 'Comfortable rooms where a partner can stay.' },
      { title: 'Newborn care', text: 'Paediatricians and a neonatal unit available around the clock.' },
    ],
  },
  {
    slug: 'physiotherapy', name: 'Physiotherapy', icon: Activity,
    image: '/images/services/physiotherapy.webp', imageAlt: 'Physiotherapist guiding an older patient through a supported leg exercise',
    summary: 'Rehabilitation to restore movement, strength and independence.',
    intro: 'Our physiotherapists help you recover after surgery, injury or illness with personalised exercise programmes and hands-on treatment.',
    treats: ['Recovery after surgery', 'Stroke rehabilitation', 'Back and joint pain', 'Sports injuries', 'Balance and falls prevention'],
    expect: [
      { title: 'Assessment', text: 'A detailed look at movement, strength and your personal goals.' },
      { title: 'Guided sessions', text: 'One-to-one treatment in a well-equipped gym.' },
      { title: 'Home programme', text: 'Printed exercises so progress continues between visits.' },
    ],
  },
  {
    slug: 'dermatology', name: 'Dermatology', icon: Sparkles,
    image: '/images/services/dermatology.webp', imageAlt: 'Dermatologist examining a patient’s skin with a dermatoscope',
    summary: 'Diagnosis and treatment of skin, hair and nail conditions.',
    intro: 'Our dermatologists treat common and complex skin conditions and provide skin checks for moles and lesions.',
    treats: ['Eczema and dermatitis', 'Acne and scarring', 'Psoriasis', 'Fungal and bacterial skin infections', 'Mole and skin lesion checks'],
    expect: [
      { title: 'Close examination', text: 'Dermatoscopy for a detailed look at moles and lesions.' },
      { title: 'Minor procedures', text: 'Biopsies and small excisions performed in clinic.' },
      { title: 'Long-term care', text: 'Treatment plans for chronic conditions, reviewed over time.' },
    ],
  },
]

export const serviceBySlug = (slug?: string) => services.find((s) => s.slug === slug)

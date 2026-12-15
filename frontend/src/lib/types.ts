export type Role = 'PATIENT' | 'DOCTOR' | 'RECEPTIONIST' | 'ADMIN'
export type AppointmentStatus = 'PENDING_PAYMENT' | 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'EXPIRED' | 'CHARGEDBACK'

export interface User { id: number; fullName: string; email: string; phone?: string; role: Role }

export interface Doctor {
  id: number; slug: string; fullName: string; specialty: string; serviceSlug: string
  qualifications: string; experienceYears: number; bio: string; languages: string[]
  consultationFee: number; imagePath: string; availableDays: string[]
  startTime: string; endTime: string; slotMinutes: number
}

export interface Slot { time: string; available: boolean }

export interface Appointment {
  id: number; reference: string; doctorId: number; doctorName: string; doctorSlug: string
  specialty: string; patientName: string; patientEmail: string; patientPhone: string
  date: string; time: string; reason?: string; status: AppointmentStatus; createdAt: string
  paymentStatus?: PaymentStatus; amount?: number; refundRequired?: boolean
}

export interface PaymentSummary {
  reference: string; appointmentStatus: AppointmentStatus; paymentStatus: PaymentStatus
  amount: number; currency: string; expiresAt: string; doctorName: string; specialty: string
  date: string; time: string; testMode: boolean; cardLast4?: string
}

export interface Receipt {
  receiptNumber: string; reference: string; paidAt?: string; patientName: string; patientEmail: string
  patientPhone: string; doctorName: string; specialty: string; date: string; time: string; description: string
  amount: number; currency: string; method?: string; cardLast4?: string; providerPaymentId?: string
  testMode: boolean; refundRequired: boolean
}

export interface CheckoutResponse { mode: 'payhere' | 'test'; actionUrl?: string; fields: Record<string, string> }

export interface ContactMessage {
  id: number; fullName: string; email: string; phone?: string; subject: string
  message: string; handled: boolean; createdAt: string
}

export interface AdminStats {
  patients: number; doctors: number; appointmentsToday: number; pending: number
  confirmed: number; completed: number; cancelled: number; unreadMessages: number
}

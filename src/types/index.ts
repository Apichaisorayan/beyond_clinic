export type AppointmentStatus = 'pending' | 'confirmed' | 'arrived' | 'cancelled'

export interface Doctor {
  id: string
  name: string
  specialty: string
}

export interface Treatment {
  id: string
  name: string
  durationMin: number
}

export interface Appointment {
  id: string
  customerName: string
  phone: string
  treatmentId: string
  doctorId: string
  start: string // ISO 8601 format
  status: AppointmentStatus
  note: string
}

export interface StatusMeta {
  label: string
  badgeClass: string
  dotClass: string
  cardBorder: string
  scheduleBlock: string
}

export const STATUS_META: Record<AppointmentStatus, StatusMeta> = {
  pending: {
    label: 'รอยืนยัน',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-400',
    cardBorder: 'border-l-amber-400',
    scheduleBlock: 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100/90 border-l-4 border-l-amber-500',
  },
  confirmed: {
    label: 'ยืนยันแล้ว',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
    cardBorder: 'border-l-sky-500',
    scheduleBlock: 'bg-sky-50 border-sky-300 text-sky-900 hover:bg-sky-100/90 border-l-4 border-l-sky-500',
  },
  arrived: {
    label: 'มาแล้ว',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    cardBorder: 'border-l-emerald-500',
    scheduleBlock: 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100/90 border-l-4 border-l-emerald-500',
  },
  cancelled: {
    label: 'ยกเลิก',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-400',
    cardBorder: 'border-l-rose-400',
    scheduleBlock: 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100/90 border-dashed border-l-4 border-l-rose-500 opacity-80 hover:opacity-100',
  }
}

import { Treatment, Doctor, Appointment } from '@/types'

export const CLINIC_OPEN_MIN = 10 * 60 + 30  // 10:30 -> 630 minutes
export const CLINIC_CLOSE_MIN = 19 * 60 + 30 // 19:30 -> 1170 minutes
export const SLOT_STEP_MIN = 30              // 30-minute intervals
export const SLOT_HEIGHT_PX = 64             // Height of each 30-min row in px

export function extractDateStr(isoStr: string): string {
  // "2026-12-14T10:30:00+07:00" -> "2026-12-14"
  return isoStr.slice(0, 10)
}

export function extractTimeStr(isoStr: string): string {
  // "2026-12-14T10:30:00+07:00" -> "10:30"
  return isoStr.slice(11, 16)
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function buildIsoString(dateStr: string, timeStr: string): string {
  return `${dateStr}T${timeStr}:00+07:00`
}

export function formatThaiDate(dateStr: string): string {
  if (!dateStr) return '-'
  const [year, month, day] = dateStr.split('-').map(Number)
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ]
  const thaiDays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
  const d = new Date(year, month - 1, day)
  const dayName = thaiDays[d.getDay()]
  return `${dayName} ${day} ${thaiMonths[month - 1]} ${year + 543}`
}

export function formatPhone(phone: string): string {
  if (!phone || phone.length !== 10) return phone || '-'
  return `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`
}

export function getTreatmentById(treatments: Treatment[], id: string): Treatment {
  return treatments.find((t) => t.id === id) || { id, name: 'ไม่ระบุ', durationMin: 30 }
}

export function getDoctorById(doctors: Doctor[], id: string): Doctor {
  return doctors.find((d) => d.id === id) || { id, name: 'ไม่ระบุแพทย์', specialty: '' }
}

export function getAppointmentTimeRange(appt: Appointment, treatments: Treatment[]) {
  const treatment = getTreatmentById(treatments, appt.treatmentId)
  const startStr = extractTimeStr(appt.start)
  const startMin = timeToMinutes(startStr)
  const endMin = startMin + treatment.durationMin
  const endStr = minutesToTime(endMin)
  return { startStr, endStr, startMin, endMin, durationMin: treatment.durationMin }
}

export function escapeHtml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

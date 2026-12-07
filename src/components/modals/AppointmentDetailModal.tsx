'use client'

import { Appointment } from '@/types'
import { formatPhone, getDoctorById, getTreatmentById, extractTimeStr, getAppointmentTimeRange } from '@/lib/utils'
import { Doctor, Treatment, STATUS_META } from '@/types'
import { useClinic } from '@/contexts/ClinicContext'

interface AppointmentDetailModalProps {
  isOpen: boolean
  appointment: Appointment | null
  onClose: () => void
}

export default function AppointmentDetailModal({ 
  isOpen, 
  appointment, 
  onClose 
}: AppointmentDetailModalProps) {
  const { doctors, treatments, updateAppointmentStatus } = useClinic()

  if (!isOpen || !appointment) return null

  const doctor = getDoctorById(doctors, appointment.doctorId)
  const treatment = getTreatmentById(treatments, appointment.treatmentId)
  const { startStr, endStr } = getAppointmentTimeRange(appointment, treatments)
  const meta = STATUS_META[appointment.status]

  const statusOptions: Array<{ key: 'pending' | 'confirmed' | 'arrived' | 'cancelled'; label: string; activeClass: string; inactiveClass: string }> = [
    { key: 'pending', label: 'รอยืนยัน', activeClass: 'bg-amber-500 text-white border-amber-600 shadow-sm', inactiveClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
    { key: 'confirmed', label: 'ยืนยันแล้ว', activeClass: 'bg-sky-600 text-white border-sky-700 shadow-sm', inactiveClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100' },
    { key: 'arrived', label: 'มาแล้ว', activeClass: 'bg-emerald-600 text-white border-emerald-700 shadow-sm', inactiveClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
    { key: 'cancelled', label: 'ยกเลิก', activeClass: 'bg-rose-600 text-white border-rose-700 shadow-sm', inactiveClass: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' },
  ]

  const handleStatusChange = (newStatus: 'pending' | 'confirmed' | 'arrived' | 'cancelled') => {
    updateAppointmentStatus(appointment.id, newStatus)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-modal="true" role="dialog">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"></div>
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <h3 className="text-base font-bold text-slate-900">รายละเอียดนัดหมาย</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดรายละเอียด"
              className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* สถานะ */}
            <div className="flex items-center justify-center">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-semibold ${meta.badgeClass}`}>
                <span className={`w-2 h-2 rounded-full ${meta.dotClass}`}></span>
                สถานะปัจจุบัน: {meta.label}
              </span>
            </div>

            {/* ข้อมูล */}
            <div className="bg-slate-50 rounded-xl p-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">ชื่อลูกค้า:</span>
                <span className="font-semibold text-slate-900">{appointment.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เบอร์โทร:</span>
                <span className="font-medium text-slate-900">{formatPhone(appointment.phone)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ทรีตเมนต์:</span>
                <span className="font-medium text-slate-900">{treatment.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ระยะเวลา:</span>
                <span className="font-medium text-slate-900">{treatment.durationMin} นาที</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">แพทย์:</span>
                <span className="font-medium text-slate-900">{doctor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เวลา:</span>
                <span className="font-medium text-slate-900">{startStr} – {endStr} น.</span>
              </div>
              {appointment.note && (
                <div className="pt-2 border-t border-slate-200">
                  <div className="text-slate-500 mb-1">หมายเหตุ:</div>
                  <div className="text-slate-900">{appointment.note}</div>
                </div>
              )}
            </div>

            {/* เลือกเปลี่ยนสถานะได้ทั้ง 4 สถานะ */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                เปลี่ยนสถานะ (สีบนตารางและรายการจะเปลี่ยนตามทันที):
              </label>
              <div className="grid grid-cols-2 gap-2">
                {statusOptions.map((opt) => {
                  const isCurrent = appointment.status === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleStatusChange(opt.key)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isCurrent ? opt.activeClass : opt.inactiveClass
                      }`}
                    >
                      {isCurrent && (
                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* ปุ่มปิด */}
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

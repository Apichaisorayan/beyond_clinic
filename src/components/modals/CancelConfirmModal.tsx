'use client'

import { Appointment } from '@/types'
import { formatPhone, getDoctorById, getTreatmentById, extractTimeStr } from '@/lib/utils'
import { Doctor, Treatment } from '@/types'

interface CancelConfirmModalProps {
  isOpen: boolean
  appointment: Appointment | null
  doctors: Doctor[]
  treatments: Treatment[]
  onConfirm: () => void
  onClose: () => void
}

export default function CancelConfirmModal({ 
  isOpen, 
  appointment, 
  doctors, 
  treatments, 
  onConfirm, 
  onClose 
}: CancelConfirmModalProps) {
  if (!isOpen || !appointment) return null

  const doctor = getDoctorById(doctors, appointment.doctorId)
  const treatment = getTreatmentById(treatments, appointment.treatmentId)
  const timeStr = extractTimeStr(appointment.start)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-modal="true" role="dialog">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"></div>
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">ยืนยันการยกเลิกนัดหมาย</h3>
            <div className="mt-3 text-left bg-slate-50 rounded-xl p-3 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">ลูกค้า:</span>
                <span className="font-medium text-slate-900">{appointment.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เบอร์:</span>
                <span className="font-medium text-slate-900">{formatPhone(appointment.phone)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ทรีตเมนต์:</span>
                <span className="font-medium text-slate-900">{treatment.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">แพทย์:</span>
                <span className="font-medium text-slate-900">{doctor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เวลา:</span>
                <span className="font-medium text-slate-900">{timeStr} น.</span>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3">
              คุณต้องการยกเลิกนัดหมายนี้ใช่หรือไม่?
            </p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              เก็บนัดไว้
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              ยืนยันยกเลิก
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

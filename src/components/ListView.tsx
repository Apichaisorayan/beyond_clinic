'use client'

import { useState } from 'react'
import { useClinic } from '@/contexts/ClinicContext'
import { extractDateStr, formatThaiDate, formatPhone, getTreatmentById, getDoctorById, getAppointmentTimeRange } from '@/lib/utils'
import { STATUS_META } from '@/types'
import { Appointment } from '@/types'
import CancelConfirmModal from './modals/CancelConfirmModal'
import AppointmentDetailModal from './modals/AppointmentDetailModal'

export default function ListView() {
  const { 
    appointments, 
    treatments, 
    doctors,
    selectedDate, 
    showAllDates, 
    searchQuery, 
    statusFilter,
    updateAppointmentStatus,
    setStatusFilter,
    setShowAllDates
  } = useClinic()

  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null)
  const [detailModalAppt, setDetailModalAppt] = useState<Appointment | null>(null)

  const handleCancelRequest = (appt: Appointment) => {
    setAppointmentToCancel(appt)
    setCancelModalOpen(true)
  }

  const handleCancelConfirm = () => {
    if (appointmentToCancel) {
      updateAppointmentStatus(appointmentToCancel.id, 'cancelled')
    }
    setCancelModalOpen(false)
    setAppointmentToCancel(null)
  }

  const filteredAppointments = appointments.filter(appt => {
    // Date filter
    if (!showAllDates && extractDateStr(appt.start) !== selectedDate) {
      return false
    }

    // Status filter
    if (statusFilter !== 'all' && appt.status !== statusFilter) {
      return false
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.trim().toLowerCase()
      const nameMatch = appt.customerName.toLowerCase().includes(query)
      const phoneMatch = appt.phone.includes(query.replace(/-/g, ''))
      if (!nameMatch && !phoneMatch) return false
    }

    return true
  }).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())

  if (filteredAppointments.length === 0) {
    let description = 'ยังไม่มีรายการนัดหมายในวันที่เลือก'
    if (searchQuery || statusFilter !== 'all') {
      description = 'ไม่พบนัดหมายที่ตรงกับคำค้นหาหรือตัวกรองที่เลือก ลองล้างตัวกรองเพื่อดูรายการทั้งหมด'
    } else if (showAllDates) {
      description = 'ยังไม่มีรายการนัดหมายในระบบ กดปุ่ม "เพิ่มนัดใหม่" เพื่อเริ่มต้น'
    }

    return (
      <section className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm">
        <div className="max-w-md mx-auto text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">ไม่พบรายการนัดหมาย</h2>
            <p className="text-sm text-slate-500 mt-1">{description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all')
                setShowAllDates(true)
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              แสดงนัดทั้งหมด
            </button>
          </div>
        </div>
      </section>
    )
  }

  const AppointmentRow = ({ appt }: { appt: Appointment }) => {
    const treatment = getTreatmentById(treatments, appt.treatmentId)
    const doctor = getDoctorById(doctors, appt.doctorId)
    const { startStr, endStr, durationMin } = getAppointmentTimeRange(appt, treatments)
    const dateStr = extractDateStr(appt.start)
    const meta = STATUS_META[appt.status]

    const StatusButtons = () => {
      if (appt.status === 'pending') {
        return (
          <>
            <button
              onClick={() => updateAppointmentStatus(appt.id, 'confirmed')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors bg-sky-600 hover:bg-sky-700 text-white shadow-xs"
            >
              ยืนยันนัด
            </button>
            <button
              onClick={() => handleCancelRequest(appt)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
            >
              ยกเลิก
            </button>
          </>
        )
      }

      if (appt.status === 'confirmed') {
        return (
          <>
            <button
              onClick={() => updateAppointmentStatus(appt.id, 'arrived')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
            >
              มาแล้ว
            </button>
            <button
              onClick={() => handleCancelRequest(appt)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
            >
              ยกเลิก
            </button>
          </>
        )
      }

      if (appt.status === 'arrived') {
        return (
          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
              </svg>
              มาแล้ว
            </span>
            {/* <button
              onClick={() => setDetailModalAppt(appt)}
              className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium cursor-pointer"
            >
              แก้ไขสถานะ
            </button> */}
          </div>
        )
      }

      if (appt.status === 'cancelled') {
        return (
          <div className="inline-flex items-center gap-2">
            <span className="text-xs text-rose-500 font-medium">ยกเลิกแล้ว</span>
            {/* <button
              onClick={() => updateAppointmentStatus(appt.id, 'confirmed')}
              className="px-2.5 py-1 text-xs rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 font-semibold cursor-pointer"
            >
              คืนสถานะ
            </button> */}
          </div>
        )
      }

      return <span className="text-xs text-slate-400">ยกเลิกแล้ว</span>
    }

    return (
      <tr className={`${appt.status === 'cancelled' ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/80'} transition-colors`}>
        <td className="py-3.5 px-4 whitespace-nowrap">
          <div className="font-bold text-slate-900">{startStr} – {endStr} น.</div>
          <div className="text-xs text-slate-500 mt-0.5">{formatThaiDate(dateStr)}</div>
        </td>
        <td className="py-3.5 px-4">
          <div className="font-semibold text-slate-900">{appt.customerName}</div>
          <div className="text-xs text-slate-500 mt-0.5">{formatPhone(appt.phone)}</div>
          {appt.note && (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-0.5 mt-1 inline-block">
              หมายเหตุ: {appt.note}
            </div>
          )}
        </td>
        <td className="py-3.5 px-4 whitespace-nowrap">
          <div className="font-medium text-slate-800">{treatment.name}</div>
          <div className="text-xs text-slate-500 mt-0.5">{durationMin} นาที</div>
        </td>
        <td className="py-3.5 px-4 whitespace-nowrap text-slate-700 font-medium">
          {doctor.name}
        </td>
        <td className="py-3.5 px-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${meta.badgeClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}></span>
            {meta.label}
          </span>
        </td>
        <td className="py-3.5 px-4 text-right whitespace-nowrap">
          <div className="inline-flex items-center gap-2">
            <StatusButtons />
          </div>
        </td>
      </tr>
    )
  }

  return (
    <section className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">วัน / เวลา</th>
                <th className="py-3.5 px-4">ลูกค้า / เบอร์โทร</th>
                <th className="py-3.5 px-4">ทรีตเมนต์</th>
                <th className="py-3.5 px-4">แพทย์ผู้ดูแล</th>
                <th className="py-3.5 px-4">สถานะ</th>
                <th className="py-3.5 px-4 text-right">จัดการสถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAppointments.map(appt => (
                <AppointmentRow key={appt.id} appt={appt} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards - simplified version */}
      <div className="md:hidden space-y-3">
        {filteredAppointments.map(appt => {
          const treatment = getTreatmentById(treatments, appt.treatmentId)
          const doctor = getDoctorById(doctors, appt.doctorId)
          const { startStr, endStr } = getAppointmentTimeRange(appt, treatments)
          const dateStr = extractDateStr(appt.start)
          const meta = STATUS_META[appt.status]

          return (
            <div key={appt.id} className={`bg-white rounded-2xl border-l-4 border-t border-r border-b border-slate-200 ${meta.cardBorder} p-4 shadow-sm space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900">{appt.customerName}</div>
                  <div className="text-sm text-slate-600 mt-0.5">{formatPhone(appt.phone)}</div>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold shrink-0 ${meta.badgeClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}></span>
                  {meta.label}
                </span>
              </div>
              
              <div className="text-sm space-y-1.5">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="font-medium">เวลา:</span>
                  <span>{formatThaiDate(dateStr)} • {startStr}–{endStr} น.</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="font-medium">ทรีตเมนต์:</span>
                  <span>{treatment.name}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="font-medium">แพทย์:</span>
                  <span>{doctor.name}</span>
                </div>
              </div>

              {appt.note && (
                <div className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                  <span className="font-medium">หมายเหตุ:</span> {appt.note}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <CancelConfirmModal
        isOpen={cancelModalOpen}
        appointment={appointmentToCancel}
        doctors={doctors}
        treatments={treatments}
        onConfirm={handleCancelConfirm}
        onClose={() => {
          setCancelModalOpen(false)
          setAppointmentToCancel(null)
        }}
      />

      <AppointmentDetailModal
        isOpen={!!detailModalAppt}
        appointment={detailModalAppt}
        onClose={() => setDetailModalAppt(null)}
      />
    </section>
  )
}

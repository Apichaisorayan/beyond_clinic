'use client'

import { useClinic } from '@/contexts/ClinicContext'
import { extractDateStr } from '@/lib/utils'
import { AppointmentStatus } from '@/types'

export default function SummaryStrip() {
  const { appointments, selectedDate, showAllDates, activeView, setStatusFilter, setActiveView } = useClinic()

  const scopedAppointments = appointments.filter(appt => {
    if (activeView === 'list' && showAllDates) return true
    return extractDateStr(appt.start) === selectedDate
  })

  const counts = {
    total: scopedAppointments.length,
    pending: scopedAppointments.filter(a => a.status === 'pending').length,
    confirmed: scopedAppointments.filter(a => a.status === 'confirmed').length,
    arrived: scopedAppointments.filter(a => a.status === 'arrived').length,
    cancelled: scopedAppointments.filter(a => a.status === 'cancelled').length,
  }

  const cards = [
    { label: 'นัดทั้งหมด', count: counts.total, accent: 'text-slate-900', dot: 'bg-slate-400', filter: 'all' as const },
    { label: 'รอยืนยัน', count: counts.pending, accent: 'text-amber-600', dot: 'bg-amber-400', filter: 'pending' as AppointmentStatus },
    { label: 'ยืนยันแล้ว', count: counts.confirmed, accent: 'text-sky-600', dot: 'bg-sky-500', filter: 'confirmed' as AppointmentStatus },
    { label: 'มาแล้ว', count: counts.arrived, accent: 'text-emerald-600', dot: 'bg-emerald-500', filter: 'arrived' as AppointmentStatus },
    { label: 'ยกเลิก', count: counts.cancelled, accent: 'text-rose-600', dot: 'bg-rose-400', filter: 'cancelled' as AppointmentStatus },
  ]

  const handleQuickFilter = (filter: 'all' | AppointmentStatus) => {
    setActiveView('list')
    setStatusFilter(filter)
  }

  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => (
        <button
          key={card.filter}
          type="button"
          onClick={() => handleQuickFilter(card.filter)}
          className="bg-white rounded-2xl border border-slate-200 px-4 py-3 text-left shadow-xs hover:border-clinic-300 hover:shadow-sm transition-all flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className={`w-2 h-2 rounded-full ${card.dot}`}></span>
              <span>{card.label}</span>
            </div>
            <div className={`text-xl sm:text-2xl font-bold mt-1 ${card.accent}`}>{card.count}</div>
          </div>
          <span className="text-xs text-slate-400">รายการ</span>
        </button>
      ))}
    </section>
  )
}

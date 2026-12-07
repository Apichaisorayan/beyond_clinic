'use client'

import { useState } from 'react'
import { useClinic } from '@/contexts/ClinicContext'
import { formatThaiDate, extractDateStr, extractTimeStr, timeToMinutes, minutesToTime, getTreatmentById, CLINIC_OPEN_MIN, CLINIC_CLOSE_MIN, SLOT_STEP_MIN, SLOT_HEIGHT_PX } from '@/lib/utils'
import { STATUS_META } from '@/types'
import { Appointment } from '@/types'
import BookingModal from './modals/BookingModal'
import AppointmentDetailModal from './modals/AppointmentDetailModal'

export default function ScheduleView() {
  const { selectedDate, doctors, appointments, treatments, showCancelledOnSchedule, setShowCancelledOnSchedule } = useClinic()
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [prefilledBooking, setPrefilledBooking] = useState<{ doctorId: string; time: string; date?: string } | null>(null)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  // กรองนัดตามวันที่เลือก
  const dayAppointments = appointments.filter(appt => {
    if (!showCancelledOnSchedule && appt.status === 'cancelled') return false
    return extractDateStr(appt.start) === selectedDate
  })

  // สร้าง time slots (10:30-19:30 ทุก 30 นาที)
  const timeSlots: string[] = []
  for (let min = CLINIC_OPEN_MIN; min < CLINIC_CLOSE_MIN; min += SLOT_STEP_MIN) {
    timeSlots.push(minutesToTime(min))
  }

  // หาตำแหน่งของนัดในตาราง
  const getAppointmentPosition = (appt: Appointment) => {
    const treatment = getTreatmentById(treatments, appt.treatmentId)
    const startTime = extractTimeStr(appt.start)
    const startMin = timeToMinutes(startTime)
    
    const slotIndex = Math.floor((startMin - CLINIC_OPEN_MIN) / SLOT_STEP_MIN)
    const heightSlots = Math.ceil(treatment.durationMin / SLOT_STEP_MIN)
    
    return {
      top: slotIndex * SLOT_HEIGHT_PX,
      height: heightSlots * SLOT_HEIGHT_PX,
      startTime,
      endTime: minutesToTime(startMin + treatment.durationMin)
    }
  }

  // จัดการคลิกช่องว่าง
  const handleSlotClick = (doctorId: string, time: string) => {
    setPrefilledBooking({ doctorId, time, date: selectedDate })
    setIsBookingModalOpen(true)
  }

  // จัดการคลิกนัด
  const handleAppointmentClick = (appt: Appointment) => {
    setSelectedAppointment(appt)
  }

  return (
    <>
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              ตารางนัดประจำวัน • {formatThaiDate(selectedDate)}
            </h2>
            <span className="text-xs bg-slate-200/80 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
              {dayAppointments.length} นัดหมาย
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>รอยืนยัน
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>ยืนยันแล้ว
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>มาแล้ว
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>ยกเลิก
            </span>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer ml-1 pl-2 border-l border-slate-300 select-none">
              <input
                type="checkbox"
                checked={showCancelledOnSchedule}
                onChange={(e) => setShowCancelledOnSchedule(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-300 text-clinic-600 focus:ring-clinic-500"
              />
              <span>แสดงนัดที่ยกเลิก</span>
            </label>
          </div>
        </div>
        
        <div className="overflow-x-auto custom-scrollbar">
          <div className="inline-flex min-w-full">
            {/* คอลัมน์เวลา */}
            <div className="w-20 flex-shrink-0 border-r border-slate-200 bg-slate-50">
              <div className="h-12 border-b border-slate-200 flex items-center justify-center">
                <span className="text-xs font-semibold text-slate-500">เวลา</span>
              </div>
              {timeSlots.map((time) => (
                <div
                  key={time}
                  className="border-b border-slate-200 flex items-center justify-center text-xs text-slate-600 font-medium"
                  style={{ height: SLOT_HEIGHT_PX }}
                >
                  {time}
                </div>
              ))}
            </div>

            {/* คอลัมน์แพทย์แต่ละคน */}
            {doctors.map((doctor) => {
              const doctorAppointments = dayAppointments.filter(appt => appt.doctorId === doctor.id)

              return (
                <div key={doctor.id} className="flex-1 min-w-[220px] border-r border-slate-200 relative">
                  {/* หัวคอลัมน์ */}
                  <div className="h-12 border-b border-slate-200 px-3 flex items-center justify-center bg-slate-50">
                    <div className="text-center">
                      <div className="text-sm font-bold text-slate-900">{doctor.name}</div>
                      <div className="text-xs text-slate-500">{doctor.specialty}</div>
                    </div>
                  </div>

                  {/* ช่องเวลา */}
                  <div className="relative" style={{ height: timeSlots.length * SLOT_HEIGHT_PX }}>
                    {/* Grid background */}
                    {timeSlots.map((time, idx) => {
                      const isSlotBeingBooked = isBookingModalOpen && prefilledBooking?.doctorId === doctor.id && prefilledBooking?.time === time

                      return (
                        <div
                          key={time}
                          className={`absolute inset-x-0 border-b border-slate-100 transition-all cursor-pointer group ${
                            isSlotBeingBooked
                              ? 'bg-clinic-100 border-2 border-clinic-500 z-10 shadow-inner'
                              : 'hover:bg-clinic-50/80'
                          }`}
                          style={{ 
                            top: idx * SLOT_HEIGHT_PX, 
                            height: SLOT_HEIGHT_PX 
                          }}
                          onClick={() => handleSlotClick(doctor.id, time)}
                        >
                          <div className={`absolute inset-0 items-center justify-center ${isSlotBeingBooked ? 'flex' : 'hidden group-hover:flex'}`}>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                              isSlotBeingBooked
                                ? 'bg-clinic-600 text-white shadow-xs animate-pulse'
                                : 'text-clinic-700 bg-clinic-100/90'
                            }`}>
                              {isSlotBeingBooked ? `กำลังจอง ${time} น.` : '+ เพิ่มนัด'}
                            </span>
                          </div>
                        </div>
                      )
                    })}

                    {/* นัดหมาย */}
                    {doctorAppointments.map((appt) => {
                      const pos = getAppointmentPosition(appt)
                      const meta = STATUS_META[appt.status]
                      const treatment = getTreatmentById(treatments, appt.treatmentId)
                      const isCompact = pos.height <= SLOT_HEIGHT_PX

                      return (
                        <div
                          key={appt.id}
                          className={`absolute inset-x-1 rounded-xl px-2.5 py-1.5 cursor-pointer transition-all hover:shadow-lg border z-20 overflow-hidden flex flex-col justify-between ${meta.scheduleBlock}`}
                          style={{ 
                            top: pos.top + 2, 
                            height: pos.height - 4 
                          }}
                          onClick={() => handleAppointmentClick(appt)}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 leading-tight">
                              <span className="text-xs font-bold truncate">{appt.customerName}</span>
                              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border shrink-0 ${meta.badgeClass}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}></span>
                                {meta.label}
                              </span>
                            </div>

                            {isCompact ? (
                              <div className="flex items-center justify-between gap-1 text-[11px] leading-tight mt-1">
                                <span className="font-medium truncate opacity-90">{treatment.name}</span>
                                <span className="font-semibold opacity-80 shrink-0 text-[10.5px]">{pos.startTime}–{pos.endTime} น.</span>
                              </div>
                            ) : (
                              <>
                                <div className="text-xs font-medium truncate opacity-90 mt-1">{treatment.name}</div>
                                <div className="text-[11px] font-semibold opacity-80 mt-0.5">{pos.startTime} – {pos.endTime} น.</div>
                              </>
                            )}
                          </div>

                          {!isCompact && appt.note && (
                            <div className="text-[10px] opacity-80 truncate mt-0.5">📝 {appt.note}</div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false)
          setPrefilledBooking(null)
        }}
        prefilled={prefilledBooking}
      />

      <AppointmentDetailModal
        isOpen={!!selectedAppointment}
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />
    </>
  )
}

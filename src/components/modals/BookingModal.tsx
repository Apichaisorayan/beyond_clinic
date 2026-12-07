'use client'

import { useState, useEffect, FormEvent } from 'react'
import { useClinic } from '@/contexts/ClinicContext'
import { Appointment, AppointmentStatus, STATUS_META } from '@/types'
import { buildIsoString, timeToMinutes, minutesToTime } from '@/lib/utils'

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  prefilled?: { doctorId: string; time: string; date?: string } | null
}

export default function BookingModal({ isOpen, onClose, prefilled }: BookingModalProps) {
  const { treatments, doctors, addAppointment, appointments, selectedDate, setSelectedDate } = useClinic()
  
  const [formData, setFormData] = useState<{
    name: string
    phone: string
    treatmentId: string
    doctorId: string
    date: string
    startTime: string
    status: AppointmentStatus
    note: string
  }>({
    name: '',
    phone: '',
    treatmentId: '',
    doctorId: '',
    date: '',
    startTime: '',
    status: 'pending',
    note: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [calculatedEndTime, setCalculatedEndTime] = useState('')

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      const today = new Date()
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      const dateStr = prefilled?.date || selectedDate || todayStr
      
      setFormData({
        name: '',
        phone: '',
        treatmentId: '', // ไม่กรอกทรีตเมนต์ค้างไว้เสมอ เพื่อให้แสดง placeholder สีเทาอ่อน
        doctorId: prefilled?.doctorId || '', // ถ้าเลือกจากตารางแพทย์รายวัน ให้กรอกแพทย์ให้ ถ้ากดปุ่มเพิ่มนัดใหม่ให้เป็นค่าว่างสีเทาอ่อน
        date: dateStr,
        startTime: prefilled?.time || '', // ถ้าเลือกจากตารางแพทย์รายวัน ให้กรอกเวลาให้ ถ้ากดปุ่มเพิ่มนัดใหม่ให้เป็นค่าว่างสีเทาอ่อน
        status: 'pending',
        note: '',
      })
      setErrors({})
    }
  }, [isOpen, prefilled, selectedDate])

  useEffect(() => {
    if (formData.treatmentId && formData.startTime) {
      const treatment = treatments.find(t => t.id === formData.treatmentId)
      if (treatment) {
        const startMin = timeToMinutes(formData.startTime)
        const endMin = startMin + treatment.durationMin
        setCalculatedEndTime(minutesToTime(endMin))
      }
    }
  }, [formData.treatmentId, formData.startTime, treatments])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // ตรวจชื่อลูกค้า
    if (!formData.name.trim()) {
      newErrors.name = 'กรุณากรอกชื่อลูกค้า'
    }

    // ตรวจเบอร์โทร: 10 หลัก ขึ้นต้นด้วย 0
    if (!formData.phone.trim()) {
      newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์'
    } else if (!/^0\d{9}$/.test(formData.phone)) {
      newErrors.phone = 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก เริ่มต้นด้วย 0'
    }

    if (!formData.treatmentId) {
      newErrors.treatment = 'กรุณาเลือกทรีตเมนต์'
    }

    if (!formData.doctorId) {
      newErrors.doctor = 'กรุณาเลือกแพทย์'
    }

    // ตรวจวันที่
    if (!formData.date) {
      newErrors.date = 'กรุณาเลือกวันที่'
    } else {
      const today = new Date()
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      if (formData.date < todayStr) {
        newErrors.date = 'ไม่สามารถนัดในวันที่ผ่านมาแล้ว'
      }
    }

    // ตรวจเวลา
    if (!formData.startTime) {
      newErrors.startTime = 'กรุณาเลือกเวลา'
    } else {
      const startMin = timeToMinutes(formData.startTime)
      const treatment = treatments.find(t => t.id === formData.treatmentId)
      const endMin = startMin + (treatment?.durationMin || 30)
      
      // ตรวจเวลาเปิด-ปิดคลินิก
      if (startMin < 630) { // 10:30
        newErrors.startTime = 'คลินิกเปิด 10:30 น.'
      } else if (endMin > 1170) { // 19:30
        newErrors.startTime = 'นัดต้องจบก่อน 19:30 น.'
      }
      
      // ตรวจนัดทับซ้อนของแพทย์ (ไม่นับนัดที่ยกเลิก)
      if (formData.doctorId && treatment && formData.date) {
        const proposedStart = buildIsoString(formData.date, formData.startTime)
        const proposedStartTime = new Date(proposedStart).getTime()
        const proposedEndTime = proposedStartTime + treatment.durationMin * 60 * 1000
        
        const conflicts = appointments.filter(appt => {
          // ข้ามนัดที่ยกเลิก
          if (appt.status === 'cancelled') return false
          
          // เฉพาะแพทย์คนเดียวกัน
          if (appt.doctorId !== formData.doctorId) return false
          
          const existingTreatment = treatments.find(t => t.id === appt.treatmentId)
          if (!existingTreatment) return false
          
          const existingStartTime = new Date(appt.start).getTime()
          const existingEndTime = existingStartTime + existingTreatment.durationMin * 60 * 1000
          
          // ตรวจว่าช่วงเวลาทับกันหรือไม่
          return (
            (proposedStartTime >= existingStartTime && proposedStartTime < existingEndTime) ||
            (proposedEndTime > existingStartTime && proposedEndTime <= existingEndTime) ||
            (proposedStartTime <= existingStartTime && proposedEndTime >= existingEndTime)
          )
        })
        
        if (conflicts.length > 0) {
          const conflict = conflicts[0]
          const conflictStart = new Date(conflict.start)
          const timeStr = conflictStart.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
          newErrors.startTime = `แพทย์มีนัดในช่วงเวลานี้แล้ว (${timeStr})`
        }
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    const newAppointment: Appointment = {
      id: `a${Date.now()}`,
      customerName: formData.name.trim(),
      phone: formData.phone.trim(),
      treatmentId: formData.treatmentId,
      doctorId: formData.doctorId,
      start: buildIsoString(formData.date, formData.startTime),
      status: formData.status,
      note: formData.note.trim(),
    }

    addAppointment(newAppointment)
    // เปลี่ยนวันที่ปัจจุบันไปยังวันที่ของนัดหมายใหม่ เพื่อให้แสดงบนตารางทันที
    if (formData.date) {
      setSelectedDate(formData.date)
    }
    onClose()
  }

  if (!isOpen) return null

  const displayTime = formData.startTime && calculatedEndTime 
    ? `${formData.startTime} – ${calculatedEndTime} น.`
    : '--:-- – --:-- น.'

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-modal="true" role="dialog">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"></div>
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">เพิ่มนัดหมายใหม่</h2>
              <p className="text-xs text-slate-500 mt-0.5">เวลาเปิดคลินิก 10:30–19:30 น. (นัดต้องจบไม่เกิน 19:30 น.)</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดฟอร์ม"
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Customer Name */}
              <div>
                <label htmlFor="input-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อลูกค้า <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value })
                    setErrors({ ...errors, name: '' })
                  }}
                  placeholder="เช่น สมหญิง รักสวย"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500"
                />
                {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="input-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  id="input-phone"
                  maxLength={10}
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value })
                    setErrors({ ...errors, phone: '' })
                  }}
                  placeholder="08xxxxxxxx (10 หลัก)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500"
                />
                {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Treatment */}
              <div>
                <label htmlFor="input-treatment" className="block text-xs font-semibold text-slate-700 mb-1">
                  ทรีตเมนต์ <span className="text-rose-500">*</span>
                </label>
                <select
                  id="input-treatment"
                  value={formData.treatmentId}
                  onChange={(e) => {
                    setFormData({ ...formData, treatmentId: e.target.value })
                    setErrors({ ...errors, treatment: '' })
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500 ${
                    !formData.treatmentId ? 'text-slate-400 font-normal' : 'text-slate-800 font-medium'
                  }`}
                >
                  <option value="" disabled className="text-slate-400">
                    -- เลือกทรีตเมนต์ --
                  </option>
                  {treatments.map((t) => (
                    <option key={t.id} value={t.id} className="text-slate-800">
                      {t.name} ({t.durationMin} นาที)
                    </option>
                  ))}
                </select>
                {errors.treatment && <p className="text-xs text-rose-600 mt-1">{errors.treatment}</p>}
              </div>

              {/* Doctor */}
              <div>
                <label htmlFor="input-doctor" className="block text-xs font-semibold text-slate-700 mb-1">
                  แพทย์ผู้ดูแล <span className="text-rose-500">*</span>
                </label>
                <select
                  id="input-doctor"
                  value={formData.doctorId}
                  onChange={(e) => {
                    setFormData({ ...formData, doctorId: e.target.value })
                    setErrors({ ...errors, doctor: '' })
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500 ${
                    !formData.doctorId ? 'text-slate-400 font-normal' : 'text-slate-800 font-medium'
                  }`}
                >
                  <option value="" disabled className="text-slate-400">
                    -- เลือกแพทย์ผู้ดูแล --
                  </option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id} className="text-slate-800">
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.doctor && <p className="text-xs text-rose-600 mt-1">{errors.doctor}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Date */}
              <div>
                <label htmlFor="input-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  วันที่นัด <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  id="input-date"
                  value={formData.date}
                  onChange={(e) => {
                    setFormData({ ...formData, date: e.target.value })
                    setErrors({ ...errors, date: '' })
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500"
                />
                {errors.date && <p className="text-xs text-rose-600 mt-1">{errors.date}</p>}
              </div>

              {/* Start Time */}
              <div>
                <label htmlFor="input-start-time" className="block text-xs font-semibold text-slate-700 mb-1">
                  เวลาเริ่ม <span className="text-rose-500">*</span>
                </label>
                <input
                  type="time"
                  id="input-start-time"
                  min="10:30"
                  max="19:00"
                  value={formData.startTime}
                  onChange={(e) => {
                    setFormData({ ...formData, startTime: e.target.value })
                    setErrors({ ...errors, startTime: '' })
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500 ${
                    !formData.startTime ? 'text-slate-400' : 'text-slate-800 font-medium'
                  }`}
                />
                {errors.startTime && <p className="text-xs text-rose-600 mt-1">{errors.startTime}</p>}
              </div>
            </div>

            {/* Auto-calculated End Time Banner */}
            <div className="rounded-xl bg-clinic-50 border border-clinic-200 px-4 py-3 flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">ช่วงเวลานัด (คำนวณอัตโนมัติ)</span>
              <span className="font-bold text-clinic-700">{displayTime}</span>
            </div>

            {/* Note */}
            <div>
              <label htmlFor="input-note" className="block text-xs font-semibold text-slate-700 mb-1">
                หมายเหตุ (ไม่บังคับ)
              </label>
              <textarea
                id="input-note"
                rows={2}
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="เช่น ลูกค้าใหม่, แพ้ยาชา, ต้องการห้องส่วนตัว..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500 resize-none"
              ></textarea>
            </div>

            {/* Footer Actions */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-clinic-600 hover:bg-clinic-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                บันทึกนัดหมาย
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

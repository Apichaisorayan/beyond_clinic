'use client'

import { useClinic } from '@/contexts/ClinicContext'
import { useState } from 'react'
import BookingModal from './modals/BookingModal'

export default function Header() {
  const { simulateApiState, resetAppointmentsToDefault } = useClinic()
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [activeSimMode, setActiveSimMode] = useState<'normal' | 'loading' | 'error'>('normal')

  const handleSimClick = (mode: 'normal' | 'loading' | 'error') => {
    setActiveSimMode(mode)
    simulateApiState(mode)
  }

  const SimButton = ({ mode, label }: { mode: 'normal' | 'loading' | 'error', label: string }) => {
    const isActive = activeSimMode === mode
    return (
      <button
        type="button"
        onClick={() => handleSimClick(mode)}
        className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
          isActive
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-3">
            {/* Brand */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-14 sm:h-16 shrink-0">
                <img 
                  src="/beyond.png" 
                  alt="Beyond Clinic Logo" 
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">Beyond Clinic</h1>
                <p className="text-xs text-slate-500 truncate">ระบบจัดการนัดหมายหน้าเคาน์เตอร์ • เปิด 10:30–19:30 น.</p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Mock API State Switcher (Desktop) */}
              <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                <span className="px-2 text-slate-500 font-medium">จำลอง API:</span>
                <SimButton mode="normal" label="ปกติ" />
                <SimButton mode="loading" label="โหลด" />
                <SimButton mode="error" label="ผิดพลาด" />
                <button
                  type="button"
                  onClick={resetAppointmentsToDefault}
                  title="รีเซ็ตเป็นข้อมูลตัวอย่างเริ่มต้น"
                  className="px-2 py-1 text-slate-500 hover:text-rose-600 transition-colors ml-1 border-l border-slate-300 font-medium"
                >
                  รีเซ็ต
                </button>
              </div>

              {/* Primary CTA: Add Appointment */}
              <button
                type="button"
                onClick={() => setIsBookingModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-clinic-600 hover:bg-clinic-700 active:scale-[0.98] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>เพิ่มนัดใหม่</span>
              </button>
            </div>
          </div>

          {/* Mock API State Switcher (Mobile) */}
          <div className="md:hidden pb-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 font-medium">จำลองสถานะ API:</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <SimButton mode="normal" label="ปกติ" />
              <SimButton mode="loading" label="โหลด" />
              <SimButton mode="error" label="ผิดพลาด" />
            </div>
          </div>
        </div>
      </header>

      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        prefilled={null}
      />
    </>
  )
}

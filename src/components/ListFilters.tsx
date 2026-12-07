'use client'

import { useClinic } from '@/contexts/ClinicContext'
import { AppointmentStatus } from '@/types'

export default function ListFilters() {
  const { searchQuery, setSearchQuery, statusFilter, setStatusFilter } = useClinic()

  const statusOptions: Array<{ key: 'all' | AppointmentStatus; label: string }> = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'pending', label: 'รอยืนยัน' },
    { key: 'confirmed', label: 'ยืนยันแล้ว' },
    { key: 'arrived', label: 'มาแล้ว' },
    { key: 'cancelled', label: 'ยกเลิก' },
  ]

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        {/* Search Box */}
        <div className="relative flex-1">
          <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาด้วยชื่อลูกค้า หรือเบอร์โทรศัพท์..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-clinic-500/30 focus:border-clinic-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {statusOptions.map((opt) => {
            const isActive = statusFilter === opt.key
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusFilter(opt.key)}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-clinic-600 text-white border-clinic-600 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

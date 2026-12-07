'use client'

import { useClinic } from '@/contexts/ClinicContext'

export default function ViewToolbar() {
  const { activeView, setActiveView, selectedDate, setSelectedDate, showAllDates, setShowAllDates } = useClinic()

  const shiftDate = (days: number) => {
    const current = new Date(selectedDate)
    current.setDate(current.getDate() + days)
    setSelectedDate(current.toISOString().slice(0, 10))
  }

  return (
    <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      {/* View Tabs */}
      <div className="inline-flex bg-slate-200/75 p-1 rounded-xl w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveView('list')}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeView === 'list'
              ? 'bg-white text-clinic-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          <span>รายการนัด</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('schedule')}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeView === 'schedule'
              ? 'bg-white text-clinic-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          <span>ตารางแพทย์รายวัน</span>
        </button>
      </div>

      {/* Date Navigation Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            aria-label="วันก่อนหน้า"
            className="p-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors border-r border-slate-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 text-sm font-medium text-slate-800 bg-transparent focus:outline-none cursor-pointer"
          />
          <button
            type="button"
            onClick={() => shiftDate(1)}
            aria-label="วันถัดไป"
            className="p-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors border-l border-slate-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>

        {activeView === 'list' && (
          <button
            type="button"
            onClick={() => setShowAllDates(!showAllDates)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium shadow-sm transition-colors ${
              showAllDates
                ? 'border-clinic-600 bg-clinic-50 text-clinic-700 font-semibold'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {showAllDates ? 'กำลังแสดงทุกวัน' : 'แสดงทุกวัน'}
          </button>
        )}
      </div>
    </section>
  )
}

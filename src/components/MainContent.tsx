'use client'

import { useClinic } from '@/contexts/ClinicContext'
import ViewToolbar from './ViewToolbar'
import SummaryStrip from './SummaryStrip'
import ListFilters from './ListFilters'
import ListView from './ListView'
import ScheduleView from './ScheduleView'

export default function MainContent() {
  const { uiStatus, activeView, showCancelledOnSchedule, setShowCancelledOnSchedule } = useClinic()

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
      <ViewToolbar />
      <SummaryStrip />
      
      {activeView === 'list' && <ListFilters />}

      {/* Schedule View Controls */}
      {activeView === 'schedule' && (
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-clinic-50 text-clinic-700 font-bold text-xs">+</span>
            <span>คลิกที่ช่องว่างเพื่อเพิ่มนัดหมาย หรือคลิกที่กล่องนัดเพื่อดูรายละเอียดและเปลี่ยนสถานะ</span>
          </div>
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={showCancelledOnSchedule}
              onChange={(e) => setShowCancelledOnSchedule(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-clinic-600 focus:ring-clinic-500"
            />
            <span>แสดงนัดที่ยกเลิกบนตาราง</span>
          </label>
        </section>
      )}

      {/* Loading State */}
      {uiStatus === 'loading' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="max-w-md mx-auto text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-clinic-50 border border-clinic-100 mx-auto flex items-center justify-center">
              <svg className="w-6 h-6 text-clinic-600 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">กำลังโหลดข้อมูลนัดหมาย...</h2>
              <p className="text-sm text-slate-500 mt-1">กรุณารอสักครู่ ระบบกำลังดึงตารางนัดหมายล่าสุดจากเซิร์ฟเวอร์</p>
            </div>
            <div className="space-y-2.5 pt-2">
              <div className="h-10 bg-slate-100 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-slate-100 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-slate-100 rounded-xl animate-pulse w-5/6 mx-auto"></div>
            </div>
          </div>
        </section>
      )}

      {/* Error State */}
      {uiStatus === 'error' && (
        <section className="bg-white rounded-2xl border border-rose-200 p-8 sm:p-12 shadow-sm">
          <div className="max-w-md mx-auto text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">ไม่สามารถเชื่อมต่อข้อมูลได้</h2>
              <p className="text-sm text-slate-500 mt-1">เกิดข้อผิดพลาดในการดึงข้อมูลนัดหมายจาก API (503 Service Unavailable) กรุณาลองใหม่อีกครั้ง</p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              <span>ลองโหลดใหม่อีกครั้ง</span>
            </button>
          </div>
        </section>
      )}

      {/* Ready State */}
      {uiStatus === 'ready' && (
        <>
          {activeView === 'list' && <ListView />}
          {activeView === 'schedule' && <ScheduleView />}
        </>
      )}
    </main>
  )
}

'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Doctor, Treatment, Appointment, AppointmentStatus } from '@/types'
import { INITIAL_DOCTORS, INITIAL_TREATMENTS, INITIAL_APPOINTMENTS } from '@/lib/mockData'

interface ClinicState {
  doctors: Doctor[]
  treatments: Treatment[]
  appointments: Appointment[]
  uiStatus: 'loading' | 'ready' | 'error'
  activeView: 'list' | 'schedule'
  selectedDate: string
  showAllDates: boolean
  searchQuery: string
  statusFilter: 'all' | AppointmentStatus
  showCancelledOnSchedule: boolean
}

interface ClinicContextType extends ClinicState {
  setActiveView: (view: 'list' | 'schedule') => void
  setSelectedDate: (date: string) => void
  setShowAllDates: (show: boolean) => void
  setSearchQuery: (query: string) => void
  setStatusFilter: (filter: 'all' | AppointmentStatus) => void
  setShowCancelledOnSchedule: (show: boolean) => void
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void
  addAppointment: (appointment: Appointment) => void
  simulateApiState: (mode: 'loading' | 'error' | 'normal') => void
  resetAppointmentsToDefault: () => void
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined)

export function ClinicProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ClinicState>({
    doctors: [],
    treatments: [],
    appointments: [],
    uiStatus: 'loading',
    activeView: 'list',
    selectedDate: '2026-12-14',
    showAllDates: false,
    searchQuery: '',
    statusFilter: 'all',
    showCancelledOnSchedule: true, // แสดงนัดที่ยกเลิกบนตารางตามค่าเริ่มต้น เพื่อให้ตารางแพทย์ตรงกับรายการนัดหมาย
  })

  useEffect(() => {
    // โหลด mock data เสมอเมื่อเปิดหน้าเว็บหรือรีเฟรช
    const loadData = async () => {
      setState(prev => ({ ...prev, uiStatus: 'loading' }))
      
      // ล้างข้อมูลเก่าใน localStorage (ถ้ามี)
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.removeItem('beyond_clinic_appointments_v1')
        } catch {}
      }

      await new Promise(resolve => setTimeout(resolve, 250))
      
      setState(prev => ({
        ...prev,
        doctors: INITIAL_DOCTORS,
        treatments: INITIAL_TREATMENTS,
        appointments: INITIAL_APPOINTMENTS,
        uiStatus: 'ready'
      }))
    }

    loadData()
  }, [])

  const setActiveView = (view: 'list' | 'schedule') => {
    setState(prev => ({ ...prev, activeView: view }))
  }

  const setSelectedDate = (date: string) => {
    setState(prev => ({ ...prev, selectedDate: date }))
  }

  const setShowAllDates = (show: boolean) => {
    setState(prev => ({ ...prev, showAllDates: show }))
  }

  const setSearchQuery = (query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }))
  }

  const setStatusFilter = (filter: 'all' | AppointmentStatus) => {
    setState(prev => ({ ...prev, statusFilter: filter }))
  }

  const setShowCancelledOnSchedule = (show: boolean) => {
    setState(prev => ({ ...prev, showCancelledOnSchedule: show }))
  }

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setState(prev => ({
      ...prev,
      appointments: prev.appointments.map(appt =>
        appt.id === id ? { ...appt, status } : appt
      )
    }))
  }

  const addAppointment = (appointment: Appointment) => {
    setState(prev => ({
      ...prev,
      appointments: [...prev.appointments, appointment]
    }))
  }

  const resetAppointmentsToDefault = () => {
    setState(prev => ({
      ...prev,
      appointments: INITIAL_APPOINTMENTS
    }))
  }

  const simulateApiState = (mode: 'loading' | 'error' | 'normal') => {
    if (mode === 'loading') {
      setState(prev => ({ ...prev, uiStatus: 'loading' }))
    } else if (mode === 'error') {
      setState(prev => ({ ...prev, uiStatus: 'error' }))
    } else {
      setState(prev => ({ ...prev, uiStatus: 'ready' }))
    }
  }

  return (
    <ClinicContext.Provider
      value={{
        ...state,
        setActiveView,
        setSelectedDate,
        setShowAllDates,
        setSearchQuery,
        setStatusFilter,
        setShowCancelledOnSchedule,
        updateAppointmentStatus,
        addAppointment,
        resetAppointmentsToDefault,
        simulateApiState,
      }}
    >
      {children}
    </ClinicContext.Provider>
  )
}

export function useClinic() {
  const context = useContext(ClinicContext)
  if (context === undefined) {
    throw new Error('useClinic must be used within a ClinicProvider')
  }
  return context
}

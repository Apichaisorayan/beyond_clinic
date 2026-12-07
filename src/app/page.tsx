'use client'

import { ClinicProvider } from '@/contexts/ClinicContext'
import Header from '@/components/Header'
import MainContent from '@/components/MainContent'

export default function Home() {
  return (
    <ClinicProvider>
      <Header />
      <MainContent />
    </ClinicProvider>
  )
}

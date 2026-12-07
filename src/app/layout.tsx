import type { Metadata } from 'next'
import { Inter, Noto_Sans_Thai } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const notoSansThai = Noto_Sans_Thai({ 
  subsets: ['thai'],
  variable: '--font-noto-sans-thai',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Beyond Clinic — ระบบจัดการนัดหมายคลินิกความงาม',
  description: 'ระบบจัดการนัดหมายหน้าเคาน์เตอร์ • เปิด 10:30–19:30 น.',
  icons: {
    icon: '/beyond.png',
    apple: '/beyond.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th" className={`${inter.variable} ${notoSansThai.variable}`}>
      <body className="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  )
}

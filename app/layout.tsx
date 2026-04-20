import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'ไก่ชนไทย - ตลาดซื้อขายไก่ชนออนไลน์',
  description: 'แพลตฟอร์มซื้อขายไก่ชนไทยที่ใหญ่ที่สุด พร้อมชุมชนผู้เลี้ยงไก่ชนทั่วประเทศ',
  keywords: 'ไก่ชน, ไก่ชนไทย, ซื้อขายไก่, ไก่ชนพันธุ์แท้',
  openGraph: {
    title: 'ไก่ชนไทย - ตลาดซื้อขายไก่ชนออนไลน์',
    description: 'แพลตฟอร์มซื้อขายไก่ชนไทยที่ใหญ่ที่สุด',
    locale: 'th_TH',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

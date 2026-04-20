import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🐓</span>
              <span className="font-bold text-xl text-white">ไก่ชนไทย</span>
            </div>
            <p className="text-sm text-stone-400">แพลตฟอร์มซื้อขายไก่ชนไทยออนไลน์ พร้อมชุมชนผู้เลี้ยงทั่วประเทศ</p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">เมนูหลัก</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/listings" className="hover:text-white transition-colors">ประกาศขายไก่</Link></li>
              <li><Link href="/listings/new" className="hover:text-white transition-colors">ลงประกาศขาย</Link></li>
              <li><Link href="/forum" className="hover:text-white transition-colors">บอร์ดพูดคุย</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">สมาชิก</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/auth/register" className="hover:text-white transition-colors">สมัครสมาชิก</Link></li>
              <li><Link href="/auth/login" className="hover:text-white transition-colors">เข้าสู่ระบบ</Link></li>
            </ul>
          </div>
        </div>
        <hr className="border-stone-700 my-6" />
        <p className="text-center text-sm text-stone-500">© {new Date().getFullYear()} ไก่ชนไทย. All rights reserved.</p>
      </div>
    </footer>
  )
}

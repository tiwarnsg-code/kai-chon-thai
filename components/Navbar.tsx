'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'
import { Menu, X, ChevronDown, LogOut, User, Plus, ShieldCheck } from 'lucide-react'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        setProfile(data)
      } else {
        setProfile(null)
      }
    }
    getUser()
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => getUser())
    return () => subscription.unsubscribe()
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    router.push('/')
    router.refresh()
  }

  const navLinks = [
    { href: '/listings', label: 'ประกาศขายไก่' },
    { href: '/forum', label: 'บอร์ดพูดคุย' },
  ]

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🐓</span>
            <span className="font-bold text-xl text-primary-700 hidden sm:block">ไก่ชนไทย</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(l => (
              <Link
                key={l.href}
                href={l.href}
                className={`font-medium transition-colors ${pathname.startsWith(l.href) ? 'text-primary-600' : 'text-stone-600 hover:text-primary-600'}`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {profile ? (
              <>
                <Link href="/listings/new" className="btn-primary flex items-center gap-1.5 text-sm py-1.5">
                  <Plus size={16} /> ลงประกาศ
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 hover:bg-stone-100 rounded-lg px-3 py-1.5 transition-colors"
                  >
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} className="w-8 h-8 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
                        {(profile.full_name || profile.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-stone-700 max-w-[120px] truncate">
                      {profile.full_name || profile.email}
                    </span>
                    <ChevronDown size={14} className="text-stone-400" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-stone-200 py-1 z-50">
                      <Link href={`/profile/${profile.id}`} onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50">
                        <User size={15} /> โปรไฟล์ของฉัน
                      </Link>
                      {profile.role === 'admin' && (
                        <Link href="/admin" onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary-600 hover:bg-stone-50">
                          <ShieldCheck size={15} /> จัดการระบบ
                        </Link>
                      )}
                      <hr className="my-1 border-stone-100" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left">
                        <LogOut size={15} /> ออกจากระบบ
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-secondary text-sm py-1.5">เข้าสู่ระบบ</Link>
                <Link href="/auth/register" className="btn-primary text-sm py-1.5">สมัครสมาชิก</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-stone-100">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
              className="block py-2 font-medium text-stone-700">
              {l.label}
            </Link>
          ))}
          <hr className="border-stone-200" />
          {profile ? (
            <>
              <Link href="/listings/new" onClick={() => setMobileOpen(false)}
                className="block py-2 font-medium text-primary-600">+ ลงประกาศ</Link>
              <Link href={`/profile/${profile.id}`} onClick={() => setMobileOpen(false)}
                className="block py-2 text-stone-700">โปรไฟล์ของฉัน</Link>
              {profile.role === 'admin' && (
                <Link href="/admin" onClick={() => setMobileOpen(false)}
                  className="block py-2 text-primary-600">จัดการระบบ</Link>
              )}
              <button onClick={handleLogout} className="block py-2 text-red-600 w-full text-left">
                ออกจากระบบ
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1 text-center text-sm">เข้าสู่ระบบ</Link>
              <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 text-center text-sm">สมัครสมาชิก</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const supabase = createClient()

  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    let result
    if (mode === 'email') {
      result = await supabase.auth.signInWithPassword({ email, password })
    } else {
      const formattedPhone = phone.startsWith('+') ? phone : `+66${phone.replace(/^0/, '')}`
      result = await supabase.auth.signInWithPassword({ phone: formattedPhone, password })
    }

    if (result.error) {
      setError('อีเมล/เบอร์โทร หรือรหัสผ่านไม่ถูกต้อง')
      setLoading(false)
      return
    }

    router.push(redirect)
    router.refresh()
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="text-center mb-8">
            <span className="text-4xl">🐓</span>
            <h1 className="text-2xl font-bold text-stone-900 mt-2">เข้าสู่ระบบ</h1>
            <p className="text-stone-500 text-sm mt-1">ยินดีต้อนรับกลับมาที่ ไก่ชนไทย</p>
          </div>

          {/* Mode toggle */}
          <div className="flex rounded-lg border border-stone-200 mb-6 overflow-hidden">
            <button
              type="button"
              onClick={() => setMode('email')}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'email' ? 'bg-primary-600 text-white' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              อีเมล
            </button>
            <button
              type="button"
              onClick={() => setMode('phone')}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'phone' ? 'bg-primary-600 text-white' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              เบอร์โทรศัพท์
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'email' ? (
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">อีเมล</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input"
                  placeholder="example@email.com"
                  required
                  autoComplete="email"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="input"
                  placeholder="0812345678"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input pr-10"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password" className="text-sm text-primary-600 hover:underline">
                ลืมรหัสผ่าน?
              </Link>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <p className="text-center text-sm text-stone-500 mt-6">
            ยังไม่มีบัญชี?{' '}
            <Link href="/auth/register" className="text-primary-600 font-medium hover:underline">
              สมัครสมาชิก
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

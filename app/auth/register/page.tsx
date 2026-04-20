'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน')
      return
    }
    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
      return
    }
    if (!email && !phone) {
      setError('กรุณาใส่อีเมลหรือเบอร์โทรศัพท์')
      return
    }

    setLoading(true)

    const signUpData: Record<string, unknown> = {
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
      },
    }

    if (email) signUpData.email = email
    if (phone) {
      signUpData.phone = phone.startsWith('+') ? phone : `+66${phone.replace(/^0/, '')}`
    }

    const { error: signUpError } = await supabase.auth.signUp(signUpData as Parameters<typeof supabase.auth.signUp>[0])

    if (signUpError) {
      if (signUpError.message.includes('already registered')) {
        setError('อีเมลหรือเบอร์โทรนี้มีบัญชีแล้ว')
      } else {
        setError(signUpError.message)
      }
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card p-8 text-center">
            <CheckCircle2 size={56} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-stone-900 mb-2">สมัครสมาชิกสำเร็จ!</h2>
            <p className="text-stone-500 text-sm mb-6">
              {email ? `กรุณาตรวจสอบอีเมล ${email} เพื่อยืนยันบัญชีของคุณ` : 'บัญชีของคุณพร้อมใช้งานแล้ว'}
            </p>
            <Link href="/auth/login" className="btn-primary inline-block">
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="text-center mb-8">
            <span className="text-4xl">🐓</span>
            <h1 className="text-2xl font-bold text-stone-900 mt-2">สมัครสมาชิก</h1>
            <p className="text-stone-500 text-sm mt-1">เข้าร่วมชุมชนไก่ชนไทย</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">ชื่อ-นามสกุล</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="input"
                placeholder="ชื่อของคุณ"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                อีเมล <span className="text-stone-400 font-normal">(ถ้ามี)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input"
                placeholder="example@email.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                เบอร์โทรศัพท์ <span className="text-stone-400 font-normal">(ถ้ามี)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="input"
                placeholder="0812345678"
              />
            </div>

            <p className="text-xs text-stone-400">* กรุณาใส่อีเมลหรือเบอร์โทรอย่างน้อย 1 อย่าง</p>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input pr-10"
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">ยืนยันรหัสผ่าน</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="input"
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'สมัครสมาชิก'}
            </button>
          </form>

          <p className="text-center text-sm text-stone-500 mt-6">
            มีบัญชีแล้ว?{' '}
            <Link href="/auth/login" className="text-primary-600 font-medium hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

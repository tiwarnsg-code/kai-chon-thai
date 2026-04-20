'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    })

    if (error) {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8">
          {sent ? (
            <div className="text-center">
              <CheckCircle2 size={56} className="text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-stone-900 mb-2">ส่งลิงก์แล้ว!</h2>
              <p className="text-stone-500 text-sm mb-6">
                เราส่งลิงก์รีเซ็ตรหัสผ่านไปที่ <strong>{email}</strong> แล้ว<br />
                กรุณาตรวจสอบอีเมลของคุณ (รวมถึงโฟลเดอร์สแปม)
              </p>
              <Link href="/auth/login" className="btn-secondary inline-flex items-center gap-2">
                <ArrowLeft size={16} /> กลับไปเข้าสู่ระบบ
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <span className="text-4xl">🔑</span>
                <h1 className="text-2xl font-bold text-stone-900 mt-2">ลืมรหัสผ่าน</h1>
                <p className="text-stone-500 text-sm mt-1">ใส่อีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">อีเมล</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input"
                    placeholder="example@email.com"
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
                </button>
              </form>

              <div className="text-center mt-6">
                <Link href="/auth/login" className="text-sm text-stone-500 hover:text-primary-600 inline-flex items-center gap-1">
                  <ArrowLeft size={14} /> กลับไปเข้าสู่ระบบ
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

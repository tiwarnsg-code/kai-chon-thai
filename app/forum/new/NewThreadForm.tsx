'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FORUM_CATEGORIES } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export default function NewThreadForm({ userId }: { userId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('general')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) { setError('กรุณากรอกหัวข้อและเนื้อหา'); return }
    setLoading(true)
    setError('')

    const { data, error: insertError } = await supabase
      .from('forum_threads')
      .insert({ user_id: userId, title: title.trim(), content: content.trim(), category })
      .select('id')
      .single()

    if (insertError) { setError('เกิดข้อผิดพลาด กรุณาลองใหม่'); setLoading(false); return }
    router.push(`/forum/${data.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">
          หัวข้อกระทู้ <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="input"
          placeholder="หัวข้อที่ต้องการพูดคุย..."
          required
          maxLength={200}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">หมวดหมู่</label>
        <select value={category} onChange={e => setCategory(e.target.value)} className="input">
          {FORUM_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">
          เนื้อหา <span className="text-red-500">*</span>
        </label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          className="input resize-none"
          placeholder="เขียนเนื้อหาของกระทู้ที่นี่..."
          rows={8}
          required
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => router.back()} className="btn-secondary flex-1">ยกเลิก</button>
        <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
          {loading ? <Loader2 size={18} className="animate-spin" /> : 'ตั้งกระทู้'}
        </button>
      </div>
    </form>
  )
}

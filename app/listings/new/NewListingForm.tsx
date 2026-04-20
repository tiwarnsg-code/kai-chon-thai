'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import ImageUpload from '@/components/shared/ImageUpload'
import { BREEDS } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import type { Profile } from '@/lib/types'

export default function NewListingForm({ userId, profile }: { userId: string; profile: Profile }) {
  const router = useRouter()
  const supabase = createClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [weight, setWeight] = useState('')
  const [breed, setBreed] = useState('')
  const [location, setLocation] = useState(profile?.location || '')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !price) { setError('กรุณากรอกข้อมูลที่จำเป็น'); return }
    setLoading(true)
    setError('')

    const { data, error: insertError } = await supabase
      .from('listings')
      .insert({
        user_id: userId,
        title,
        description: description || null,
        price: parseFloat(price),
        weight: weight ? parseFloat(weight) : null,
        breed: breed || null,
        location: location || null,
        images,
        status: 'active',
      })
      .select('id')
      .single()

    if (insertError) {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setLoading(false)
      return
    }

    router.push(`/listings/${data.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">
          ชื่อประกาศ <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="input"
          placeholder="เช่น ไก่เหลืองหางขาว อายุ 2 ปี น้ำเสียงดี"
          required
          maxLength={200}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">รายละเอียด</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="input resize-none"
          placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับไก่..."
          rows={5}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            ราคา (บาท) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="input"
            placeholder="0"
            min="0"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">น้ำหนัก (กก.)</label>
          <input
            type="number"
            value={weight}
            onChange={e => setWeight(e.target.value)}
            className="input"
            placeholder="0.00"
            min="0"
            step="0.1"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">พันธุ์ไก่</label>
          <select value={breed} onChange={e => setBreed(e.target.value)} className="input">
            <option value="">เลือกพันธุ์</option>
            {BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">สถานที่</label>
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="input"
            placeholder="จังหวัด / อำเภอ"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">ภาพถ่าย</label>
        <ImageUpload value={images} onChange={setImages} userId={userId} maxFiles={5} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => router.back()} className="btn-secondary flex-1">ยกเลิก</button>
        <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
          {loading ? <Loader2 size={18} className="animate-spin" /> : 'ลงประกาศ'}
        </button>
      </div>
    </form>
  )
}

'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Loader2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface Props {
  value: string[]
  onChange: (urls: string[]) => void
  maxFiles?: number
  bucket?: string
  userId: string
}

export default function ImageUpload({ value, onChange, maxFiles = 5, bucket = 'listing-images', userId }: Props) {
  const supabase = createClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = async (files: FileList) => {
    if (value.length + files.length > maxFiles) {
      setError(`อัปโหลดได้สูงสุด ${maxFiles} ภาพ`)
      return
    }
    setUploading(true)
    setError('')
    const newUrls: string[] = []

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setError('กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น')
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('ขนาดไฟล์ต้องไม่เกิน 5MB')
        continue
      }
      const ext = file.name.split('.').pop()
      const path = `${userId}/${uuidv4()}.${ext}`
      const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        setError('เกิดข้อผิดพลาดในการอัปโหลด')
        continue
      }

      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path)
      newUrls.push(publicUrl)
    }

    onChange([...value, ...newUrls])
    setUploading(false)
  }

  const removeImage = async (url: string) => {
    // Extract path from URL
    const path = url.split(`/storage/v1/object/public/${bucket}/`)[1]
    if (path) await supabase.storage.from(bucket).remove([path])
    onChange(value.filter(u => u !== url))
  }

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-2">
        {value.map((url, i) => (
          <div key={i} className="relative aspect-square rounded-lg overflow-hidden group border border-stone-200">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(url)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={12} />
            </button>
            {i === 0 && (
              <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs text-center py-0.5">หลัก</span>
            )}
          </div>
        ))}

        {value.length < maxFiles && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-lg border-2 border-dashed border-stone-300 hover:border-primary-400 flex flex-col items-center justify-center gap-1 transition-colors bg-stone-50 hover:bg-primary-50"
          >
            {uploading ? (
              <Loader2 size={20} className="animate-spin text-primary-500" />
            ) : (
              <>
                <Upload size={20} className="text-stone-400" />
                <span className="text-xs text-stone-400">อัปโหลด</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => e.target.files && handleFiles(e.target.files)}
      />

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      <p className="text-xs text-stone-400 mt-1">อัปโหลดได้สูงสุด {maxFiles} ภาพ, ขนาดไม่เกิน 5MB ต่อภาพ</p>
    </div>
  )
}

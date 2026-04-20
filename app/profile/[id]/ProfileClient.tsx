'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import ListingCard from '@/components/listings/ListingCard'
import ImageUpload from '@/components/shared/ImageUpload'
import { formatDate } from '@/lib/utils'
import type { Profile, Listing } from '@/lib/types'
import { Edit2, Save, X, MapPin, Phone, Mail, Calendar } from 'lucide-react'

interface Props {
  profile: Profile
  listings: Listing[]
  isOwn: boolean
  currentUser: Profile | null
}

export default function ProfileClient({ profile: initProfile, listings, isOwn }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [profile, setProfile] = useState(initProfile)
  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState(profile.full_name || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [location, setLocation] = useState(profile.location || '')
  const [avatar, setAvatar] = useState<string[]>(profile.avatar_url ? [profile.avatar_url] : [])
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const { data } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        bio,
        location,
        avatar_url: avatar[0] || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id)
      .select()
      .single()
    if (data) setProfile(data as Profile)
    setEditing(false)
    setSaving(false)
    router.refresh()
  }

  const activeListings = listings.filter(l => l.status === 'active')
  const soldListings = listings.filter(l => l.status === 'sold')

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-6">
            {editing ? (
              <div className="space-y-4">
                <div className="flex justify-center mb-2">
                  <ImageUpload
                    value={avatar}
                    onChange={setAvatar}
                    userId={profile.id}
                    bucket="avatars"
                    maxFiles={1}
                  />
                </div>
                <input value={fullName} onChange={e => setFullName(e.target.value)} className="input" placeholder="ชื่อ-นามสกุล" />
                <textarea value={bio} onChange={e => setBio(e.target.value)} className="input resize-none" placeholder="แนะนำตัวเอง..." rows={3} />
                <input value={location} onChange={e => setLocation(e.target.value)} className="input" placeholder="จังหวัด / พื้นที่" />
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-1.5 text-sm">
                    <Save size={15} /> บันทึก
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary flex items-center gap-1 text-sm px-3">
                    <X size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center text-center mb-4">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} className="w-20 h-20 rounded-full object-cover mb-3" alt="" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-3xl mb-3">
                      {(profile.full_name || profile.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <h2 className="font-bold text-xl text-stone-900">{profile.full_name || 'ไม่ระบุชื่อ'}</h2>
                  {profile.role === 'admin' && (
                    <span className="badge bg-primary-100 text-primary-700 mt-1">แอดมิน</span>
                  )}
                </div>

                {profile.bio && <p className="text-stone-600 text-sm text-center mb-4">{profile.bio}</p>}

                <div className="space-y-2 text-sm text-stone-500">
                  {profile.email && (
                    <div className="flex items-center gap-2"><Mail size={14} /><span className="truncate">{profile.email}</span></div>
                  )}
                  {profile.phone && (
                    <div className="flex items-center gap-2"><Phone size={14} /><span>{profile.phone}</span></div>
                  )}
                  {profile.location && (
                    <div className="flex items-center gap-2"><MapPin size={14} /><span>{profile.location}</span></div>
                  )}
                  <div className="flex items-center gap-2"><Calendar size={14} /><span>สมาชิกตั้งแต่ {formatDate(profile.created_at)}</span></div>
                </div>

                {isOwn && (
                  <button onClick={() => setEditing(true)} className="btn-secondary w-full mt-4 flex items-center justify-center gap-2 text-sm">
                    <Edit2 size={15} /> แก้ไขโปรไฟล์
                  </button>
                )}
              </>
            )}
          </div>

          {/* Stats */}
          <div className="card p-4 grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-primary-600">{activeListings.length}</p>
              <p className="text-xs text-stone-500">ประกาศที่ขาย</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-700">{soldListings.length}</p>
              <p className="text-xs text-stone-500">ขายแล้ว</p>
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="lg:col-span-2">
          <h3 className="font-bold text-lg text-stone-900 mb-4">
            ประกาศทั้งหมด ({listings.length})
          </h3>
          {listings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="card p-10 text-center text-stone-400">
              <p>ยังไม่มีประกาศ</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

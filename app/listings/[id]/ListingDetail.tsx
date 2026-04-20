'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import CommentSection from '@/components/shared/CommentSection'
import { formatPrice, formatDate } from '@/lib/utils'
import type { Listing, ListingComment, Profile } from '@/lib/types'
import { MapPin, Weight, User, Phone, Calendar, Eye, ChevronLeft, ChevronRight, Trash2, Edit, CheckCircle } from 'lucide-react'

interface Props {
  listing: Listing & { profiles: Profile }
  comments: ListingComment[]
  currentUser: Profile | null
}

export default function ListingDetail({ listing, comments: initComments, currentUser }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [comments, setComments] = useState(initComments)
  const [imgIdx, setImgIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  const isOwner = currentUser?.id === listing.user_id
  const isAdmin = currentUser?.role === 'admin'
  const images = listing.images?.length ? listing.images : []

  const handleComment = async (content: string, parentId?: string) => {
    if (!currentUser) return
    const { data } = await supabase
      .from('listing_comments')
      .insert({ listing_id: listing.id, user_id: currentUser.id, content, parent_id: parentId || null })
      .select('*, profiles(id, full_name, email, avatar_url, role)')
      .single()
    if (data) setComments(prev => [...prev, data as ListingComment])
  }

  const handleDeleteComment = async (id: string) => {
    await supabase.from('listing_comments').delete().eq('id', id)
    setComments(prev => prev.filter(c => c.id !== id))
  }

  const handleDelete = async () => {
    if (!confirm('ต้องการลบประกาศนี้?')) return
    setDeleting(true)
    await supabase.from('listings').delete().eq('id', listing.id)
    router.push('/listings')
  }

  const handleMarkSold = async () => {
    await supabase.from('listings').update({ status: 'sold' }).eq('id', listing.id)
    router.refresh()
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/listings" className="inline-flex items-center gap-1 text-stone-500 hover:text-primary-600 text-sm mb-6 transition-colors">
        <ChevronLeft size={16} /> กลับไปรายการ
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Images + Details */}
        <div className="lg:col-span-3 space-y-4">
          {/* Image Gallery */}
          <div className="card overflow-hidden">
            <div className="relative aspect-[4/3] bg-stone-100">
              {images.length > 0 ? (
                <>
                  <img src={images[imgIdx]} alt={listing.title} className="w-full h-full object-cover" />
                  {listing.status === 'sold' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-red-600 text-white font-bold text-2xl px-6 py-3 rounded-xl rotate-[-15deg]">ขายแล้ว</span>
                    </div>
                  )}
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors">
                        <ChevronLeft size={20} />
                      </button>
                      <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors">
                        <ChevronRight size={20} />
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setImgIdx(i)}
                            className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/50'}`} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl">🐓</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto">
                {images.map((url, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === imgIdx ? 'border-primary-500' : 'border-transparent'}`}>
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-xl font-bold text-stone-900">{listing.title}</h1>
              {(isOwner || isAdmin) && (
                <div className="flex gap-2 flex-shrink-0">
                  {isOwner && listing.status === 'active' && (
                    <button onClick={handleMarkSold} className="btn-secondary text-xs py-1.5 flex items-center gap-1">
                      <CheckCircle size={14} /> ขายแล้ว
                    </button>
                  )}
                  {(isOwner || isAdmin) && (
                    <button onClick={handleDelete} disabled={deleting} className="btn-danger text-xs py-1.5 flex items-center gap-1">
                      <Trash2 size={14} /> ลบ
                    </button>
                  )}
                </div>
              )}
            </div>

            <p className="text-3xl font-bold text-primary-600 mb-4">{formatPrice(listing.price)}</p>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {listing.breed && (
                <div className="bg-stone-50 rounded-lg p-3">
                  <p className="text-xs text-stone-400 mb-0.5">พันธุ์</p>
                  <p className="font-semibold text-stone-800">{listing.breed}</p>
                </div>
              )}
              {listing.weight && (
                <div className="bg-stone-50 rounded-lg p-3">
                  <p className="text-xs text-stone-400 mb-0.5">น้ำหนัก</p>
                  <p className="font-semibold text-stone-800 flex items-center gap-1"><Weight size={14} />{listing.weight} กก.</p>
                </div>
              )}
              {listing.location && (
                <div className="bg-stone-50 rounded-lg p-3">
                  <p className="text-xs text-stone-400 mb-0.5">สถานที่</p>
                  <p className="font-semibold text-stone-800 flex items-center gap-1"><MapPin size={14} />{listing.location}</p>
                </div>
              )}
              <div className="bg-stone-50 rounded-lg p-3">
                <p className="text-xs text-stone-400 mb-0.5">ยอดเข้าชม</p>
                <p className="font-semibold text-stone-800 flex items-center gap-1"><Eye size={14} />{listing.views}</p>
              </div>
            </div>

            {listing.description && (
              <div className="border-t border-stone-100 pt-4">
                <h3 className="font-semibold text-stone-800 mb-2">รายละเอียด</h3>
                <p className="text-stone-600 text-sm whitespace-pre-wrap leading-relaxed">{listing.description}</p>
              </div>
            )}

            <p className="text-xs text-stone-400 mt-4 flex items-center gap-1">
              <Calendar size={12} /> ลงประกาศเมื่อ {formatDate(listing.created_at)}
            </p>
          </div>
        </div>

        {/* Right: Seller Info + Comments */}
        <div className="lg:col-span-2 space-y-4">
          {/* Seller */}
          <div className="card p-5">
            <h3 className="font-semibold text-stone-800 mb-4">ข้อมูลผู้ขาย</h3>
            <div className="flex items-center gap-3 mb-4">
              {listing.profiles?.avatar_url ? (
                <img src={listing.profiles.avatar_url} className="w-12 h-12 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                  {(listing.profiles?.full_name || listing.profiles?.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-semibold text-stone-900">{listing.profiles?.full_name || 'ไม่ระบุชื่อ'}</p>
                {listing.profiles?.location && (
                  <p className="text-sm text-stone-400 flex items-center gap-1"><MapPin size={12} />{listing.profiles.location}</p>
                )}
              </div>
            </div>
            {listing.profiles?.phone && (
              <a href={`tel:${listing.profiles.phone}`}
                className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                <Phone size={16} /> โทรติดต่อ
              </a>
            )}
            <Link href={`/profile/${listing.profiles?.id}`}
              className="btn-secondary w-full mt-2 flex items-center justify-center gap-2 py-2.5 text-sm">
              <User size={15} /> ดูโปรไฟล์ผู้ขาย
            </Link>
          </div>

          {/* Comments */}
          <div className="card p-5">
            <CommentSection
              comments={comments}
              currentUser={currentUser}
              onComment={handleComment}
              onDelete={handleDeleteComment}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

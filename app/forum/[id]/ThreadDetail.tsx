'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import CommentSection from '@/components/shared/CommentSection'
import { formatDate, formatRelativeTime } from '@/lib/utils'
import { FORUM_CATEGORIES } from '@/lib/utils'
import type { ForumThread, ForumComment, Profile } from '@/lib/types'
import { ChevronLeft, Eye, MessageCircle, Trash2, Pin, Calendar } from 'lucide-react'

interface Props {
  thread: ForumThread & { profiles: Profile }
  comments: ForumComment[]
  currentUser: Profile | null
}

export default function ThreadDetail({ thread, comments: initComments, currentUser }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [comments, setComments] = useState(initComments)
  const [deleting, setDeleting] = useState(false)

  const isOwner = currentUser?.id === thread.user_id
  const isAdmin = currentUser?.role === 'admin'
  const categoryLabel = FORUM_CATEGORIES.find(c => c.value === thread.category)?.label || thread.category

  const handleComment = async (content: string, parentId?: string) => {
    if (!currentUser) return
    const { data } = await supabase
      .from('forum_comments')
      .insert({ thread_id: thread.id, user_id: currentUser.id, content, parent_id: parentId || null })
      .select('*, profiles(id, full_name, email, avatar_url, role)')
      .single()
    if (data) setComments(prev => [...prev, data as ForumComment])
  }

  const handleDeleteComment = async (id: string) => {
    await supabase.from('forum_comments').delete().eq('id', id)
    setComments(prev => prev.filter(c => c.id !== id))
  }

  const handleDelete = async () => {
    if (!confirm('ต้องการลบกระทู้นี้?')) return
    setDeleting(true)
    await supabase.from('forum_threads').delete().eq('id', thread.id)
    router.push('/forum')
  }

  const handlePin = async () => {
    await supabase.from('forum_threads').update({ is_pinned: !thread.is_pinned }).eq('id', thread.id)
    router.refresh()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/forum" className="inline-flex items-center gap-1 text-stone-500 hover:text-primary-600 text-sm mb-6 transition-colors">
        <ChevronLeft size={16} /> กลับไปบอร์ด
      </Link>

      {/* Thread */}
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {thread.is_pinned && <Pin size={14} className="text-primary-500" />}
              <span className="badge bg-stone-100 text-stone-600 text-xs">{categoryLabel}</span>
            </div>
            <h1 className="text-xl font-bold text-stone-900">{thread.title}</h1>
          </div>
          {(isOwner || isAdmin) && (
            <div className="flex gap-2 flex-shrink-0">
              {isAdmin && (
                <button onClick={handlePin} className="btn-secondary text-xs py-1.5 flex items-center gap-1">
                  <Pin size={13} /> {thread.is_pinned ? 'ยกเลิกปักหมุด' : 'ปักหมุด'}
                </button>
              )}
              <button onClick={handleDelete} disabled={deleting} className="btn-danger text-xs py-1.5 flex items-center gap-1">
                <Trash2 size={13} /> ลบ
              </button>
            </div>
          )}
        </div>

        {/* Author */}
        <div className="flex items-center gap-3 mb-5">
          {thread.profiles?.avatar_url ? (
            <img src={thread.profiles.avatar_url} className="w-10 h-10 rounded-full object-cover" alt="" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
              {(thread.profiles?.full_name || thread.profiles?.email || 'U')[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-stone-900 flex items-center gap-1.5">
              {thread.profiles?.full_name || thread.profiles?.email || 'ผู้ใช้'}
              {thread.profiles?.role === 'admin' && (
                <span className="badge bg-primary-100 text-primary-700 text-xs">แอดมิน</span>
              )}
            </p>
            <p className="text-xs text-stone-400 flex items-center gap-1">
              <Calendar size={11} />{formatDate(thread.created_at)}
            </p>
          </div>
        </div>

        <div className="prose prose-stone max-w-none">
          <p className="text-stone-700 whitespace-pre-wrap leading-relaxed">{thread.content}</p>
        </div>

        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-stone-100 text-xs text-stone-400">
          <span className="flex items-center gap-1"><Eye size={12} /> {thread.views} ครั้ง</span>
          <span className="flex items-center gap-1"><MessageCircle size={12} /> {comments.length} ความคิดเห็น</span>
        </div>
      </div>

      {/* Comments */}
      <div className="card p-6">
        <CommentSection
          comments={comments}
          currentUser={currentUser}
          onComment={handleComment}
          onDelete={handleDeleteComment}
        />
      </div>
    </div>
  )
}

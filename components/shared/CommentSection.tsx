'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatRelativeTime } from '@/lib/utils'
import type { ListingComment, ForumComment, Profile } from '@/lib/types'
import { MessageCircle, Reply, Trash2, Send } from 'lucide-react'

type AnyComment = (ListingComment | ForumComment) & { replies?: AnyComment[] }

interface Props {
  comments: AnyComment[]
  currentUser: Profile | null
  onComment: (content: string, parentId?: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

function CommentItem({
  comment,
  currentUser,
  depth,
  onReply,
  onDelete,
}: {
  comment: AnyComment
  currentUser: Profile | null
  depth: number
  onReply: (parentId: string, content: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)

  const handleReply = async () => {
    if (!replyText.trim()) return
    setLoading(true)
    await onReply(comment.id, replyText.trim())
    setReplyText('')
    setReplyOpen(false)
    setLoading(false)
  }

  const canDelete = currentUser && (currentUser.id === comment.user_id || currentUser.role === 'admin')

  return (
    <div className={`${depth > 0 ? 'ml-6 pl-4 border-l-2 border-stone-200' : ''}`}>
      <div className="flex gap-3 py-3">
        <div className="flex-shrink-0">
          {comment.profiles?.avatar_url ? (
            <img src={comment.profiles.avatar_url} className="w-8 h-8 rounded-full object-cover" alt="" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs">
              {(comment.profiles?.full_name || comment.profiles?.email || 'U')[0].toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-stone-800">
              {comment.profiles?.full_name || comment.profiles?.email || 'ผู้ใช้'}
            </span>
            {comment.profiles?.role === 'admin' && (
              <span className="badge bg-primary-100 text-primary-700">แอดมิน</span>
            )}
            <span className="text-xs text-stone-400">{formatRelativeTime(comment.created_at)}</span>
          </div>
          <p className="text-stone-700 text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-3 mt-2">
            {currentUser && depth < 2 && (
              <button
                onClick={() => setReplyOpen(!replyOpen)}
                className="flex items-center gap-1 text-xs text-stone-400 hover:text-primary-600 transition-colors"
              >
                <Reply size={13} /> ตอบกลับ
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(comment.id)}
                className="flex items-center gap-1 text-xs text-stone-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={13} /> ลบ
              </button>
            )}
          </div>
          {replyOpen && (
            <div className="mt-3 flex gap-2">
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="ตอบกลับ..."
                rows={2}
                className="input text-sm resize-none flex-1"
              />
              <button
                onClick={handleReply}
                disabled={loading || !replyText.trim()}
                className="btn-primary self-end px-3 py-1.5 text-sm flex items-center gap-1"
              >
                <Send size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
      {comment.replies?.map(reply => (
        <CommentItem
          key={reply.id}
          comment={reply}
          currentUser={currentUser}
          depth={depth + 1}
          onReply={onReply}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default function CommentSection({ comments, currentUser, onComment, onDelete }: Props) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    await onComment(text.trim())
    setText('')
    setLoading(false)
  }

  const handleReply = async (parentId: string, content: string) => {
    await onComment(content, parentId)
  }

  // Build tree
  const roots = comments.filter(c => !c.parent_id)
  const addReplies = (comment: AnyComment): AnyComment => ({
    ...comment,
    replies: comments.filter(c => c.parent_id === comment.id).map(addReplies),
  })
  const tree = roots.map(addReplies)

  return (
    <div>
      <h3 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
        <MessageCircle size={18} />
        ความคิดเห็น ({comments.length})
      </h3>

      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              {currentUser.avatar_url ? (
                <img src={currentUser.avatar_url} className="w-9 h-9 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
                  {(currentUser.full_name || currentUser.email || 'U')[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 flex gap-2">
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="แสดงความคิดเห็น..."
                rows={3}
                className="input resize-none flex-1 text-sm"
              />
              <button type="submit" disabled={loading || !text.trim()} className="btn-primary self-end flex items-center gap-1.5">
                <Send size={15} /> ส่ง
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-stone-50 rounded-lg p-4 mb-6 text-center text-sm text-stone-500">
          <a href="/auth/login" className="text-primary-600 font-medium hover:underline">เข้าสู่ระบบ</a> เพื่อแสดงความคิดเห็น
        </div>
      )}

      <div className="divide-y divide-stone-100">
        {tree.length === 0 ? (
          <p className="text-stone-400 text-sm text-center py-6">ยังไม่มีความคิดเห็น เป็นคนแรกที่แสดงความคิดเห็น!</p>
        ) : (
          tree.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUser={currentUser}
              depth={0}
              onReply={handleReply}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  )
}

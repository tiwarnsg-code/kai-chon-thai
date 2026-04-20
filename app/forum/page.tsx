import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatRelativeTime } from '@/lib/utils'
import { FORUM_CATEGORIES } from '@/lib/utils'
import { Search, MessageCircle, Eye, Pin, Plus, ChevronRight } from 'lucide-react'
import type { ForumThread } from '@/lib/types'

interface SearchParams {
  q?: string
  category?: string
  sort?: string
  page?: string
}

const PAGE_SIZE = 15

export default async function ForumPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const page = parseInt(searchParams.page || '1')
  const offset = (page - 1) * PAGE_SIZE

  let query = supabase
    .from('forum_threads')
    .select('*, profiles(id, full_name, email, avatar_url)', { count: 'exact' })

  if (searchParams.q) {
    query = query.or(`title.ilike.%${searchParams.q}%,content.ilike.%${searchParams.q}%`)
  }
  if (searchParams.category && searchParams.category !== 'all') {
    query = query.eq('category', searchParams.category)
  }

  const sortMap: Record<string, [string, boolean]> = {
    newest: ['created_at', false],
    oldest: ['created_at', true],
    views: ['views', false],
  }
  const [sortCol, asc] = sortMap[searchParams.sort || 'newest'] || ['created_at', false]
  query = query.order('is_pinned', { ascending: false }).order(sortCol, { ascending: asc }).range(offset, offset + PAGE_SIZE - 1)

  const { data: threads, count } = await query
  const totalPages = Math.ceil((count || 0) / PAGE_SIZE)

  // Get comment counts
  const threadIds = (threads || []).map((t: ForumThread) => t.id)
  const { data: commentCounts } = threadIds.length
    ? await supabase.from('forum_comments').select('thread_id').in('thread_id', threadIds)
    : { data: [] }

  const countMap: Record<string, number> = {}
  commentCounts?.forEach((r: { thread_id: string }) => {
    countMap[r.thread_id] = (countMap[r.thread_id] || 0) + 1
  })

  const categoryLabel = (val: string) => FORUM_CATEGORIES.find(c => c.value === val)?.label || val

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">บอร์ดพูดคุย</h1>
          <p className="text-stone-500 text-sm mt-0.5">{count || 0} กระทู้</p>
        </div>
        <Link href="/forum/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} /> ตั้งกระทู้
        </Link>
      </div>

      {/* Filters */}
      <form method="GET" className="card p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input name="q" defaultValue={searchParams.q} className="input pl-9" placeholder="ค้นหากระทู้..." />
          </div>
          <select name="category" defaultValue={searchParams.category || 'all'} className="input w-44">
            <option value="all">ทุกหมวดหมู่</option>
            {FORUM_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select name="sort" defaultValue={searchParams.sort || 'newest'} className="input w-40">
            <option value="newest">ใหม่ล่าสุด</option>
            <option value="oldest">เก่าที่สุด</option>
            <option value="views">ยอดนิยม</option>
          </select>
          <button type="submit" className="btn-primary">ค้นหา</button>
          <a href="/forum" className="btn-secondary">ล้าง</a>
        </div>
      </form>

      {/* Categories filter pills */}
      <div className="flex gap-2 flex-wrap mb-4">
        {[{ value: 'all', label: 'ทั้งหมด' }, ...FORUM_CATEGORIES].map(c => (
          <a
            key={c.value}
            href={`/forum${c.value !== 'all' ? `?category=${c.value}` : ''}`}
            className={`badge px-3 py-1.5 text-sm transition-colors ${(searchParams.category || 'all') === c.value ? 'bg-primary-600 text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'}`}
          >
            {c.label}
          </a>
        ))}
      </div>

      {/* Thread list */}
      {threads && threads.length > 0 ? (
        <div className="space-y-2">
          {threads.map((thread: ForumThread & { profiles: { id: string; full_name: string; email: string; avatar_url: string } }) => (
            <Link key={thread.id} href={`/forum/${thread.id}`}
              className="card hover:shadow-md transition-shadow p-4 flex items-start gap-4 group block">
              <div className="flex-shrink-0 mt-0.5">
                {thread.profiles?.avatar_url ? (
                  <img src={thread.profiles.avatar_url} className="w-9 h-9 rounded-full object-cover" alt="" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
                    {(thread.profiles?.full_name || thread.profiles?.email || 'U')[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  {thread.is_pinned && <Pin size={14} className="text-primary-500 mt-0.5 flex-shrink-0" />}
                  <span className="badge bg-stone-100 text-stone-600 text-xs">{categoryLabel(thread.category)}</span>
                  <h3 className="font-semibold text-stone-900 group-hover:text-primary-600 transition-colors line-clamp-1">
                    {thread.title}
                  </h3>
                </div>
                <p className="text-stone-500 text-sm line-clamp-1 mt-0.5">{thread.content}</p>
                <div className="flex items-center gap-4 mt-1.5 text-xs text-stone-400">
                  <span>{thread.profiles?.full_name || thread.profiles?.email || 'ผู้ใช้'}</span>
                  <span>{formatRelativeTime(thread.created_at)}</span>
                  <span className="flex items-center gap-1"><Eye size={12} />{thread.views}</span>
                  <span className="flex items-center gap-1"><MessageCircle size={12} />{countMap[thread.id] || 0}</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-stone-300 flex-shrink-0 self-center" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-stone-400">
          <span className="text-6xl block mb-4">💬</span>
          <p className="text-lg">ยังไม่มีกระทู้</p>
          <Link href="/forum/new" className="btn-primary mt-4 inline-block">ตั้งกระทู้แรก</Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
            const params = new URLSearchParams({
              ...(searchParams.q && { q: searchParams.q }),
              ...(searchParams.category && { category: searchParams.category }),
              ...(searchParams.sort && { sort: searchParams.sort }),
              page: String(p),
            })
            return (
              <a key={p} href={`/forum?${params}`}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium ${p === page ? 'bg-primary-600 text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'}`}>
                {p}
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}

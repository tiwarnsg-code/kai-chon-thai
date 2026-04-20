import { createClient } from '@/lib/supabase/server'
import ListingCard from '@/components/listings/ListingCard'
import Link from 'next/link'
import { ArrowRight, Tag, MessageCircle, Users } from 'lucide-react'
import type { Listing, ForumThread } from '@/lib/types'
import { formatRelativeTime } from '@/lib/utils'
import { FORUM_CATEGORIES } from '@/lib/utils'

export default async function HomePage() {
  const supabase = createClient()

  const [
    { data: listings },
    { data: threads },
    { count: listingCount },
    { count: userCount },
  ] = await Promise.all([
    supabase.from('listings').select('*, profiles(id, full_name, email, avatar_url)').eq('status', 'active').order('created_at', { ascending: false }).limit(8),
    supabase.from('forum_threads').select('*, profiles(id, full_name, email, avatar_url)').order('created_at', { ascending: false }).limit(5),
    supabase.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
  ])

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-orange-500 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-4">🐓</div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">ไก่ชนไทย</h1>
          <p className="text-xl text-primary-100 mb-8">ตลาดซื้อขายไก่ชนออนไลน์ที่ใหญ่ที่สุด พร้อมชุมชนผู้เลี้ยงทั่วประเทศ</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/listings" className="bg-white text-primary-700 font-bold py-3 px-8 rounded-xl hover:bg-primary-50 transition-colors">
              ดูประกาศขายไก่
            </Link>
            <Link href="/listings/new" className="bg-primary-800 text-white font-bold py-3 px-8 rounded-xl hover:bg-primary-900 transition-colors border border-primary-500">
              ลงประกาศขาย
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-stone-200 py-6">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary-600">{listingCount || 0}</p>
            <p className="text-sm text-stone-500">ประกาศ</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary-600">{userCount || 0}</p>
            <p className="text-sm text-stone-500">สมาชิก</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary-600">24/7</p>
            <p className="text-sm text-stone-500">ออนไลน์</p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Latest Listings */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Tag size={20} className="text-primary-600" /> ประกาศขายล่าสุด
            </h2>
            <Link href="/listings" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              ดูทั้งหมด <ArrowRight size={15} />
            </Link>
          </div>
          {listings && listings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {listings.map(l => <ListingCard key={l.id} listing={l as Listing} />)}
            </div>
          ) : (
            <div className="card p-8 text-center text-stone-400">
              <p>ยังไม่มีประกาศ</p>
              <Link href="/listings/new" className="btn-primary mt-3 inline-block">ลงประกาศแรก</Link>
            </div>
          )}
        </section>

        {/* Latest Forum */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <MessageCircle size={20} className="text-primary-600" /> กระทู้ล่าสุด
            </h2>
            <Link href="/forum" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              ดูทั้งหมด <ArrowRight size={15} />
            </Link>
          </div>
          {threads && threads.length > 0 ? (
            <div className="card divide-y divide-stone-100">
              {threads.map((t: ForumThread & { profiles: { full_name: string; email: string } }) => (
                <Link key={t.id} href={`/forum/${t.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-stone-50 transition-colors group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="badge bg-stone-100 text-stone-600 text-xs">
                        {FORUM_CATEGORIES.find(c => c.value === t.category)?.label}
                      </span>
                    </div>
                    <p className="font-medium text-stone-900 group-hover:text-primary-600 transition-colors line-clamp-1">{t.title}</p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {t.profiles?.full_name || t.profiles?.email} · {formatRelativeTime(t.created_at)}
                    </p>
                  </div>
                  <ArrowRight size={15} className="text-stone-300 flex-shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center text-stone-400">
              <p>ยังไม่มีกระทู้</p>
              <Link href="/forum/new" className="btn-primary mt-3 inline-block">ตั้งกระทู้แรก</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

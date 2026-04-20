'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { formatRelativeTime } from '@/lib/utils'
import type { Profile, Listing, ForumThread } from '@/lib/types'
import { Users, Tag, MessageCircle, Trash2, ShieldCheck, ShieldOff, Pin, PinOff } from 'lucide-react'
import Link from 'next/link'

interface Props {
  users: Profile[]
  listings: (Listing & { profiles: { full_name: string; email: string } })[]
  threads: (ForumThread & { profiles: { full_name: string; email: string } })[]
  stats: { userCount: number; listingCount: number; threadCount: number }
}

type Tab = 'users' | 'listings' | 'threads'

export default function AdminClient({ users: initUsers, listings: initListings, threads: initThreads, stats }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('users')
  const [users, setUsers] = useState(initUsers)
  const [listings, setListings] = useState(initListings)
  const [threads, setThreads] = useState(initThreads)

  const deleteUser = async (id: string) => {
    if (!confirm('ต้องการลบบัญชีผู้ใช้นี้?')) return
    // Note: deleting from profiles cascades; for full auth delete, use service role in API route
    await supabase.from('profiles').delete().eq('id', id)
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  const toggleAdmin = async (user: Profile) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    await supabase.from('profiles').update({ role: newRole }).eq('id', user.id)
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
  }

  const deleteListing = async (id: string) => {
    if (!confirm('ต้องการลบประกาศนี้?')) return
    await supabase.from('listings').delete().eq('id', id)
    setListings(prev => prev.filter(l => l.id !== id))
  }

  const deleteThread = async (id: string) => {
    if (!confirm('ต้องการลบกระทู้นี้?')) return
    await supabase.from('forum_threads').delete().eq('id', id)
    setThreads(prev => prev.filter(t => t.id !== id))
  }

  const togglePin = async (thread: ForumThread) => {
    await supabase.from('forum_threads').update({ is_pinned: !thread.is_pinned }).eq('id', thread.id)
    setThreads(prev => prev.map(t => t.id === thread.id ? { ...t, is_pinned: !t.is_pinned } : t))
  }

  const tabs = [
    { key: 'users' as Tab, label: 'ผู้ใช้งาน', count: stats.userCount, icon: Users },
    { key: 'listings' as Tab, label: 'ประกาศ', count: stats.listingCount, icon: Tag },
    { key: 'threads' as Tab, label: 'กระทู้', count: stats.threadCount, icon: MessageCircle },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <ShieldCheck size={28} className="text-primary-600" />
        <h1 className="text-2xl font-bold text-stone-900">จัดการระบบ</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {tabs.map(t => (
          <div key={t.key} className="card p-5 text-center cursor-pointer hover:shadow-md transition-shadow" onClick={() => setTab(t.key)}>
            <t.icon size={24} className="text-primary-600 mx-auto mb-2" />
            <p className="text-3xl font-bold text-stone-900">{t.count}</p>
            <p className="text-sm text-stone-500">{t.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex rounded-lg border border-stone-200 mb-6 overflow-hidden w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-5 py-2 text-sm font-medium transition-colors ${tab === t.key ? 'bg-primary-600 text-white' : 'text-stone-600 hover:bg-stone-50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Users */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ผู้ใช้</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">เบอร์โทร</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">สมัครเมื่อ</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">สิทธิ์</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-stone-900">{u.full_name || '-'}</p>
                      <p className="text-stone-400 text-xs">{u.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{u.phone || '-'}</td>
                  <td className="px-4 py-3 text-stone-500">{formatRelativeTime(u.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${u.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-stone-100 text-stone-600'}`}>
                      {u.role === 'admin' ? 'แอดมิน' : 'ผู้ใช้'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => toggleAdmin(u)} title={u.role === 'admin' ? 'ถอดแอดมิน' : 'แต่งตั้งแอดมิน'}
                        className="p-1.5 rounded hover:bg-stone-100 text-stone-400 hover:text-primary-600 transition-colors">
                        {u.role === 'admin' ? <ShieldOff size={15} /> : <ShieldCheck size={15} />}
                      </button>
                      <button onClick={() => deleteUser(u.id)}
                        className="p-1.5 rounded hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Listings */}
      {tab === 'listings' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ชื่อประกาศ</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ผู้ลง</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ราคา</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">สถานะ</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">เมื่อ</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {listings.map(l => (
                <tr key={l.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <Link href={`/listings/${l.id}`} className="font-medium text-stone-900 hover:text-primary-600 line-clamp-1 max-w-xs block">
                      {l.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{l.profiles?.full_name || l.profiles?.email || '-'}</td>
                  <td className="px-4 py-3 font-medium text-primary-600">{l.price.toLocaleString()} ฿</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${l.status === 'active' ? 'bg-green-100 text-green-700' : l.status === 'sold' ? 'bg-stone-100 text-stone-600' : 'bg-yellow-100 text-yellow-700'}`}>
                      {l.status === 'active' ? 'ขายอยู่' : l.status === 'sold' ? 'ขายแล้ว' : 'ซ่อน'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-500">{formatRelativeTime(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteListing(l.id)}
                      className="p-1.5 rounded hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Threads */}
      {tab === 'threads' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">หัวข้อ</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ผู้ตั้ง</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">ปักหมุด</th>
                <th className="text-left px-4 py-3 font-semibold text-stone-700">เมื่อ</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {threads.map(t => (
                <tr key={t.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <Link href={`/forum/${t.id}`} className="font-medium text-stone-900 hover:text-primary-600 line-clamp-1 max-w-xs block">
                      {t.is_pinned && <Pin size={12} className="inline text-primary-500 mr-1" />}
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{t.profiles?.full_name || t.profiles?.email || '-'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => togglePin(t)}
                      className="p-1.5 rounded hover:bg-stone-100 transition-colors">
                      {t.is_pinned ? <Pin size={15} className="text-primary-500" /> : <PinOff size={15} className="text-stone-400" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-stone-500">{formatRelativeTime(t.created_at)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteThread(t.id)}
                      className="p-1.5 rounded hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

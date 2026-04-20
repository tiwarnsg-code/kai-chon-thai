import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminClient from './AdminClient'

export default async function AdminPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || profile.role !== 'admin') redirect('/')

  const [
    { data: users, count: userCount },
    { data: listings, count: listingCount },
    { data: threads, count: threadCount },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
    supabase.from('listings').select('*, profiles(full_name, email)', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
    supabase.from('forum_threads').select('*, profiles(full_name, email)', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
  ])

  return (
    <AdminClient
      users={users || []}
      listings={listings || []}
      threads={threads || []}
      stats={{ userCount: userCount || 0, listingCount: listingCount || 0, threadCount: threadCount || 0 }}
    />
  )
}

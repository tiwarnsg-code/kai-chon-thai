import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ThreadDetail from './ThreadDetail'

export default async function ThreadPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  await supabase.rpc('increment_thread_views', { thread_id: params.id }).catch(() => {})

  const [{ data: thread }, { data: comments }] = await Promise.all([
    supabase
      .from('forum_threads')
      .select('*, profiles(id, full_name, email, avatar_url, role)')
      .eq('id', params.id)
      .single(),
    supabase
      .from('forum_comments')
      .select('*, profiles(id, full_name, email, avatar_url, role)')
      .eq('thread_id', params.id)
      .order('created_at', { ascending: true }),
  ])

  if (!thread) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const currentProfile = user
    ? (await supabase.from('profiles').select('*').eq('id', user.id).single()).data
    : null

  return <ThreadDetail thread={thread} comments={comments || []} currentUser={currentProfile} />
}

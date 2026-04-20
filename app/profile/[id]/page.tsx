import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProfileClient from './ProfileClient'

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: profile }, { data: listings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', params.id).single(),
    supabase.from('listings').select('*').eq('user_id', params.id).order('created_at', { ascending: false }),
  ])

  if (!profile) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const isOwn = user?.id === params.id
  const currentProfile = user
    ? (await supabase.from('profiles').select('*').eq('id', user.id).single()).data
    : null

  return <ProfileClient profile={profile} listings={listings || []} isOwn={isOwn} currentUser={currentProfile} />
}

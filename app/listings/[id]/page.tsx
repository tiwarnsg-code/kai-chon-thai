import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ListingDetail from './ListingDetail'

export default async function ListingPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  // Increment view count
  await supabase.rpc('increment_listing_views', { listing_id: params.id }).catch(() => {})

  const [{ data: listing }, { data: comments }] = await Promise.all([
    supabase
      .from('listings')
      .select('*, profiles(id, full_name, email, avatar_url, phone, location, role)')
      .eq('id', params.id)
      .single(),
    supabase
      .from('listing_comments')
      .select('*, profiles(id, full_name, email, avatar_url, role)')
      .eq('listing_id', params.id)
      .order('created_at', { ascending: true }),
  ])

  if (!listing) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const currentProfile = user
    ? (await supabase.from('profiles').select('*').eq('id', user.id).single()).data
    : null

  return <ListingDetail listing={listing} comments={comments || []} currentUser={currentProfile} />
}

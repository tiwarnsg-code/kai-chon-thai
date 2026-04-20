import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewListingForm from './NewListingForm'

export default async function NewListingPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirect=/listings/new')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-stone-900 mb-6">ลงประกาศขายไก่</h1>
      <NewListingForm userId={user.id} profile={profile} />
    </div>
  )
}

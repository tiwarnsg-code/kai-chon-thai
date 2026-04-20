import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewThreadForm from './NewThreadForm'

export default async function NewThreadPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirect=/forum/new')

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-stone-900 mb-6">ตั้งกระทู้ใหม่</h1>
      <NewThreadForm userId={user.id} />
    </div>
  )
}

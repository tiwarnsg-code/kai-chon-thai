import { createClient } from '@/lib/supabase/server'
import ListingCard from '@/components/listings/ListingCard'
import { BREEDS } from '@/lib/utils'
import { Search, SlidersHorizontal, Plus } from 'lucide-react'
import Link from 'next/link'
import type { Listing } from '@/lib/types'

interface SearchParams {
  q?: string
  breed?: string
  minPrice?: string
  maxPrice?: string
  location?: string
  sort?: string
  page?: string
}

const PAGE_SIZE = 12

export default async function ListingsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const page = parseInt(searchParams.page || '1')
  const offset = (page - 1) * PAGE_SIZE

  let query = supabase
    .from('listings')
    .select('*, profiles(id, full_name, email, avatar_url)', { count: 'exact' })
    .eq('status', 'active')

  if (searchParams.q) {
    query = query.or(`title.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%,breed.ilike.%${searchParams.q}%`)
  }
  if (searchParams.breed && searchParams.breed !== 'all') {
    query = query.eq('breed', searchParams.breed)
  }
  if (searchParams.minPrice) {
    query = query.gte('price', parseFloat(searchParams.minPrice))
  }
  if (searchParams.maxPrice) {
    query = query.lte('price', parseFloat(searchParams.maxPrice))
  }
  if (searchParams.location) {
    query = query.ilike('location', `%${searchParams.location}%`)
  }

  const sortMap: Record<string, string> = {
    newest: 'created_at',
    oldest: 'created_at',
    price_asc: 'price',
    price_desc: 'price',
    views: 'views',
  }
  const sortCol = sortMap[searchParams.sort || 'newest'] || 'created_at'
  const ascending = searchParams.sort === 'oldest' || searchParams.sort === 'price_asc'
  query = query.order(sortCol, { ascending }).range(offset, offset + PAGE_SIZE - 1)

  const { data: listings, count } = await query
  const totalPages = Math.ceil((count || 0) / PAGE_SIZE)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">ประกาศขายไก่ชน</h1>
          <p className="text-stone-500 text-sm mt-0.5">พบ {count || 0} รายการ</p>
        </div>
        <Link href="/listings/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} /> ลงประกาศ
        </Link>
      </div>

      {/* Filters */}
      <form method="GET" className="card p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              name="q"
              defaultValue={searchParams.q}
              className="input pl-9"
              placeholder="ค้นหาชื่อ, พันธุ์, รายละเอียด..."
            />
          </div>
          <select name="breed" defaultValue={searchParams.breed || 'all'} className="input">
            <option value="all">ทุกพันธุ์</option>
            {BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <input name="location" defaultValue={searchParams.location} className="input" placeholder="จังหวัด/พื้นที่" />
          <select name="sort" defaultValue={searchParams.sort || 'newest'} className="input">
            <option value="newest">ใหม่ล่าสุด</option>
            <option value="oldest">เก่าที่สุด</option>
            <option value="price_asc">ราคา: น้อย → มาก</option>
            <option value="price_desc">ราคา: มาก → น้อย</option>
            <option value="views">ยอดนิยม</option>
          </select>
        </div>
        <div className="flex gap-3 mt-3">
          <input name="minPrice" type="number" defaultValue={searchParams.minPrice} className="input w-36" placeholder="ราคาต่ำสุด" />
          <span className="self-center text-stone-400">-</span>
          <input name="maxPrice" type="number" defaultValue={searchParams.maxPrice} className="input w-36" placeholder="ราคาสูงสุด" />
          <button type="submit" className="btn-primary flex items-center gap-2">
            <SlidersHorizontal size={15} /> กรอง
          </button>
          <a href="/listings" className="btn-secondary">ล้าง</a>
        </div>
      </form>

      {/* Grid */}
      {listings && listings.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {listings.map(listing => (
              <ListingCard key={listing.id} listing={listing as Listing} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
                const params = new URLSearchParams({
                  ...(searchParams.q && { q: searchParams.q }),
                  ...(searchParams.breed && { breed: searchParams.breed }),
                  ...(searchParams.sort && { sort: searchParams.sort }),
                  page: String(p),
                })
                return (
                  <a
                    key={p}
                    href={`/listings?${params}`}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-primary-600 text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'}`}
                  >
                    {p}
                  </a>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 text-stone-400">
          <span className="text-6xl block mb-4">🐓</span>
          <p className="text-lg">ไม่พบประกาศที่ตรงกับการค้นหา</p>
          <Link href="/listings/new" className="btn-primary mt-4 inline-block">ลงประกาศแรก</Link>
        </div>
      )}
    </div>
  )
}

import Link from 'next/link'
import { MapPin, Weight, Tag, Eye } from 'lucide-react'
import { formatPrice, formatRelativeTime } from '@/lib/utils'
import type { Listing } from '@/lib/types'

export default function ListingCard({ listing }: { listing: Listing }) {
  const mainImage = listing.images?.[0]

  return (
    <Link href={`/listings/${listing.id}`} className="card hover:shadow-md transition-shadow group block">
      <div className="aspect-[4/3] overflow-hidden bg-stone-100 relative">
        {mainImage ? (
          <img
            src={mainImage}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🐓</div>
        )}
        {listing.status === 'sold' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-600 text-white font-bold text-lg px-4 py-2 rounded-lg rotate-[-15deg]">ขายแล้ว</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <span className="badge bg-primary-600 text-white text-xs">
            {listing.breed || 'ไก่ชน'}
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-stone-900 line-clamp-2 group-hover:text-primary-600 transition-colors mb-2">
          {listing.title}
        </h3>
        <p className="text-2xl font-bold text-primary-600 mb-3">{formatPrice(listing.price)}</p>

        <div className="space-y-1.5 text-sm text-stone-500">
          {listing.weight && (
            <div className="flex items-center gap-1.5">
              <Weight size={14} />
              <span>{listing.weight} กก.</span>
            </div>
          )}
          {listing.location && (
            <div className="flex items-center gap-1.5">
              <MapPin size={14} />
              <span className="line-clamp-1">{listing.location}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-100">
          <span className="text-xs text-stone-400">{formatRelativeTime(listing.created_at)}</span>
          <span className="flex items-center gap-1 text-xs text-stone-400">
            <Eye size={12} /> {listing.views}
          </span>
        </div>
      </div>
    </Link>
  )
}

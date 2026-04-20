export type Profile = {
  id: string
  email: string | null
  phone: string | null
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  location: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string
}

export type Listing = {
  id: string
  user_id: string
  title: string
  description: string | null
  price: number
  weight: number | null
  breed: string | null
  location: string | null
  status: 'active' | 'sold' | 'hidden'
  views: number
  images: string[]
  created_at: string
  updated_at: string
  profiles?: Profile
}

export type ListingComment = {
  id: string
  listing_id: string
  user_id: string
  parent_id: string | null
  content: string
  created_at: string
  updated_at: string
  profiles?: Profile
  replies?: ListingComment[]
}

export type ForumThread = {
  id: string
  user_id: string
  title: string
  content: string
  category: 'general' | 'buy_sell' | 'technique' | 'event' | 'other'
  views: number
  is_pinned: boolean
  created_at: string
  updated_at: string
  profiles?: Profile
  comment_count?: number
}

export type ForumComment = {
  id: string
  thread_id: string
  user_id: string
  parent_id: string | null
  content: string
  created_at: string
  updated_at: string
  profiles?: Profile
  replies?: ForumComment[]
}

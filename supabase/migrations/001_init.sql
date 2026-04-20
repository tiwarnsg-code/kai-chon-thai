-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =============================================
-- PROFILES TABLE (extends auth.users)
-- =============================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text unique,
  phone text unique,
  full_name text,
  avatar_url text,
  bio text,
  location text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, phone, full_name, role)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when new.email = 'tiwarnsg@gmail.com' then 'admin' else 'user' end
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- LISTINGS TABLE (ประกาศขายไก่)
-- =============================================
create table public.listings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  price numeric(12,2) not null,
  weight numeric(6,2),            -- kg
  breed text,                      -- พันธุ์ไก่
  location text,
  status text not null default 'active' check (status in ('active', 'sold', 'hidden')),
  views integer not null default 0,
  images text[] default '{}',     -- array of storage URLs
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- LISTING COMMENTS (คอมเมนต์ในประกาศ)
-- =============================================
create table public.listing_comments (
  id uuid default uuid_generate_v4() primary key,
  listing_id uuid references public.listings(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  parent_id uuid references public.listing_comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- FORUM THREADS (กระทู้พูดคุย)
-- =============================================
create table public.forum_threads (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  content text not null,
  category text not null default 'general' check (category in ('general','buy_sell','technique','event','other')),
  views integer not null default 0,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- FORUM COMMENTS (คอมเมนต์ในกระทู้)
-- =============================================
create table public.forum_comments (
  id uuid default uuid_generate_v4() primary key,
  thread_id uuid references public.forum_threads(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  parent_id uuid references public.forum_comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_comments enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_comments enable row level security;

-- Profiles: public read, own write
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Listings: public read, auth insert, own update/delete
create policy "Listings are viewable by everyone" on public.listings for select using (true);
create policy "Authenticated users can create listings" on public.listings for insert with check (auth.uid() = user_id);
create policy "Users can update own listings" on public.listings for update using (auth.uid() = user_id);
create policy "Users can delete own listings" on public.listings for delete using (auth.uid() = user_id);
create policy "Admins can manage all listings" on public.listings for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Listing comments: public read, auth insert, own delete
create policy "Listing comments are viewable by everyone" on public.listing_comments for select using (true);
create policy "Authenticated users can comment on listings" on public.listing_comments for insert with check (auth.uid() = user_id);
create policy "Users can delete own listing comments" on public.listing_comments for delete using (auth.uid() = user_id);
create policy "Admins can manage listing comments" on public.listing_comments for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Forum threads: public read, auth insert, own update/delete
create policy "Forum threads are viewable by everyone" on public.forum_threads for select using (true);
create policy "Authenticated users can create threads" on public.forum_threads for insert with check (auth.uid() = user_id);
create policy "Users can update own threads" on public.forum_threads for update using (auth.uid() = user_id);
create policy "Users can delete own threads" on public.forum_threads for delete using (auth.uid() = user_id);
create policy "Admins can manage all threads" on public.forum_threads for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Forum comments: public read, auth insert, own delete
create policy "Forum comments are viewable by everyone" on public.forum_comments for select using (true);
create policy "Authenticated users can comment on threads" on public.forum_comments for insert with check (auth.uid() = user_id);
create policy "Users can delete own forum comments" on public.forum_comments for delete using (auth.uid() = user_id);
create policy "Admins can manage forum comments" on public.forum_comments for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- =============================================
-- STORAGE BUCKETS
-- =============================================
insert into storage.buckets (id, name, public) values ('listing-images', 'listing-images', true);
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);

create policy "Listing images are publicly accessible" on storage.objects for select using (bucket_id = 'listing-images');
create policy "Authenticated users can upload listing images" on storage.objects for insert with check (bucket_id = 'listing-images' and auth.role() = 'authenticated');
create policy "Users can update own listing images" on storage.objects for update using (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Users can delete own listing images" on storage.objects for delete using (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Avatars are publicly accessible" on storage.objects for select using (bucket_id = 'avatars');
create policy "Authenticated users can upload avatars" on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
create policy "Users can update own avatars" on storage.objects for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- =============================================
-- INDEXES
-- =============================================
create index on public.listings (user_id);
create index on public.listings (status);
create index on public.listings (breed);
create index on public.listings (created_at desc);
create index on public.listing_comments (listing_id);
create index on public.listing_comments (parent_id);
create index on public.forum_threads (category);
create index on public.forum_threads (created_at desc);
create index on public.forum_comments (thread_id);
create index on public.forum_comments (parent_id);

-- Increment listing views
create or replace function increment_listing_views(listing_id uuid)
returns void as $$
  update public.listings set views = views + 1 where id = listing_id;
$$ language sql security definer;

-- Increment thread views
create or replace function increment_thread_views(thread_id uuid)
returns void as $$
  update public.forum_threads set views = views + 1 where id = thread_id;
$$ language sql security definer;

-- Get forum thread comment counts
create or replace function get_thread_comment_counts()
returns table(thread_id uuid, comment_count bigint) as $$
  select thread_id, count(*) as comment_count
  from public.forum_comments
  group by thread_id;
$$ language sql security definer;

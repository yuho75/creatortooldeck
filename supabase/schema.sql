-- Run this once in your Supabase SQL Editor to enable the Dual-Site Content Studio (/admin)

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  target_site text not null check (target_site in ('site2_main', 'site1_blogger')),
  slug text not null unique,
  title text not null,
  excerpt text default '',
  category text default 'Guides',
  tags text[] default '{}',
  related_tool_slug text,
  content_html text not null,
  cover_image_url text,
  reading_time text default '5 min read',
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  blogger_post_id text,
  published_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_blog_posts_target_status
  on public.blog_posts (target_site, status, published_at desc);

-- Enable Row Level Security (public can read published Site 2 posts; server uses service role key for /admin)
alter table public.blog_posts enable row level security;

create policy "Public can read published site2 posts"
  on public.blog_posts
  for select
  using (target_site = 'site2_main' and status in ('published', 'scheduled') and published_at <= now());

-- Contact form inbox (keeps your personal email 100% private)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text default 'General Inquiry',
  message text not null,
  created_at timestamptz default now()
);

alter table public.contact_messages enable row level security;

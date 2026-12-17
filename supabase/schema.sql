-- Run this in your Supabase SQL Editor when connecting Supabase Postgres
create table if not exists public.leads (
  id text primary key,
  business_name text not null,
  category text not null default 'Local Business',
  city text not null default '',
  country text not null default 'US',
  address text default '',
  phone text default '',
  email text default '',
  website_status text not null default 'NO_WEBSITE',
  rating numeric(3,1) default 4.8,
  review_count integer default 0,
  photo_url text default '',
  google_maps_url text default '',
  services text default '',
  template_variant text not null default 'obsidian-flagship',
  pitch_subject text default '',
  pitch_body text default '',
  preview_slug text unique,
  preview_approved boolean not null default false,
  view_count integer not null default 0,
  last_viewed_at timestamptz,
  status text not null default 'LEAD_DISCOVERED',
  deal_value integer not null default 4800,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now()
);

-- If upgrading an existing leads table, run these safely:
alter table public.leads add column if not exists address text default '';
alter table public.leads add column if not exists photo_url text default '';
alter table public.leads add column if not exists google_maps_url text default '';
alter table public.leads add column if not exists services text default '';
alter table public.leads add column if not exists template_variant text not null default 'obsidian-flagship';
alter table public.leads add column if not exists preview_approved boolean not null default false;
alter table public.leads add column if not exists view_count integer not null default 0;
alter table public.leads add column if not exists last_viewed_at timestamptz;

create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_preview_slug_idx on public.leads (preview_slug);
create index if not exists leads_last_contacted_idx on public.leads (last_contacted_at);

-- Server-side revoked admin sessions (allows instant logout invalidation across instances)
create table if not exists public.revoked_sessions (
  jti text primary key,
  expires_at timestamptz not null,
  revoked_at timestamptz not null default now()
);

-- Security hardening: enable Row-Level Security and revoke all public/anon access
alter table public.leads enable row level security;
alter table public.revoked_sessions enable row level security;

revoke all on table public.leads from anon, authenticated;
revoke all on table public.revoked_sessions from anon, authenticated;

grant usage on schema public to postgres, service_role;
grant all privileges on table public.leads to postgres, service_role;
grant all privileges on table public.revoked_sessions to postgres, service_role;

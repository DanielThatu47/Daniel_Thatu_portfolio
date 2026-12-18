create extension if not exists pgcrypto;

create table if not exists projects (
  id text primary key,
  title text not null,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  duration text,
  github text,
  live text,
  project_type text not null default 'website' check (project_type in ('website', 'apk')),
  gradient text not null default 'from-purple-400 to-pink-600',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text not null,
  location text,
  start_date text,
  end_date text,
  description text not null default '',
  technologies jsonb not null default '[]'::jsonb,
  source text not null default 'manual',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_published_order on projects(is_published, display_order);
create index if not exists experiences_published_order on experiences(is_published, display_order);

alter table projects enable row level security;
alter table experiences enable row level security;
do $$ begin
  create policy "public can read published projects" on projects for select using (is_published = true);
exception when duplicate_object then null;
end $$;

do $$ begin
  create policy "public can read published experiences" on experiences for select using (is_published = true);
exception when duplicate_object then null;
end $$;

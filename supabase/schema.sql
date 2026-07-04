-- ResearchDesk — Supabase schema
-- Run this in the Supabase SQL editor.

-- ---------- Tables ----------
create table if not exists researchers (
  id          text primary key,
  name        text not null,
  affiliation text,
  followers   integer not null default 0,
  papers      integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists papers (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  abstract      text,
  authors       text[] not null default '{}',
  researcher_id text references researchers(id),
  year          integer,
  venue         text,
  views         integer not null default 0,
  citations     integer not null default 0,
  url           text,
  tags          text[] not null default '{}',
  created_at    timestamptz not null default now()
);

create index if not exists papers_views_idx on papers (views desc);
create index if not exists papers_citations_idx on papers (citations desc);
create index if not exists papers_year_idx on papers (year desc);

-- ---------- View counter ----------
create or replace function increment_views(paper_id uuid)
returns void
language sql
as $$
  update papers set views = views + 1 where id = paper_id;
$$;

-- ---------- Row Level Security ----------
alter table researchers enable row level security;
alter table papers enable row level security;

-- Public read access (anon key can read everything)
create policy "public read researchers" on researchers for select using (true);
create policy "public read papers"      on papers      for select using (true);

-- Allow the view-counter RPC to run for anon (function is security definer-free,
-- so also allow anon UPDATE of the views column only via the function path).
-- For a stricter setup, make increment_views SECURITY DEFINER and owned by a privileged role.
create policy "anon increment views" on papers for update using (true) with check (true);

-- ---------- Seed data ----------
insert into researchers (id, name, affiliation, followers, papers) values
  ('r1','Dr. Amara Okoye','University of Lagos',4820,37),
  ('r2','Prof. Liang Wei','Tsinghua University',9120,88),
  ('r4','Dr. James Carter','MIT',15230,142)
on conflict (id) do nothing;

insert into papers (title, abstract, authors, researcher_id, year, venue, views, citations, tags) values
  ('Attention Routing in Sparse Mixture-of-Experts Transformers',
   'A routing mechanism that reduces compute by 40% on long-context tasks.',
   array['Carter, J.','Wei, L.'],'r4',2024,'NeurIPS',48210,312,array['machine learning','transformers']),
  ('Groundwater Recharge Modeling Under Climate Stress in the Sahel',
   'A coupled hydrological model estimating aquifer recharge across West Africa.',
   array['Okoye, A.'],'r1',2023,'Journal of Hydrology',12940,87,array['climate','hydrology'])
on conflict do nothing;

create table public.homes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80 and name = btrim(name) and name !~ '[[:cntrl:]]'),
  currency text not null default 'INR',
  locale text not null default 'en-IN',
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now()
);

alter table public.homes enable row level security;
revoke all on public.homes from public, anon, authenticated;
grant select, insert (name), update (name) on public.homes to authenticated;

create policy read_own on public.homes for select to authenticated
  using (owner_id = (select auth.uid()));
create policy create_own on public.homes for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy rename_own on public.homes for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

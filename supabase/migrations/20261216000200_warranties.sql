create table public.warranties (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null,
  asset_id uuid not null,
  kind text not null check (kind in ('standard','extended')),
  provider text check (provider = btrim(provider) and char_length(provider) between 1 and 120),
  contact text check (contact = btrim(contact) and char_length(contact) between 1 and 160),
  reference text check (reference = btrim(reference) and char_length(reference) between 1 and 100),
  starts_on date check (starts_on between date '0001-01-01' and date '9999-12-31'),
  ends_on date not null check (ends_on between date '0001-01-01' and date '9999-12-31'),
  created_at timestamptz not null default now(),
  foreign key(home_id,asset_id) references public.assets(home_id,id) on delete cascade,
  unique(home_id,asset_id,kind),
  check (starts_on is null or starts_on <= ends_on)
);
create index warranties_expiry on public.warranties(home_id,ends_on);
alter table public.warranties enable row level security;
revoke all on public.warranties from public,anon,authenticated;
grant select, delete,
  insert(home_id,asset_id,kind,provider,contact,reference,starts_on,ends_on),
  update(provider,contact,reference,starts_on,ends_on)
  on public.warranties to authenticated;
create policy own_warranties on public.warranties for all to authenticated
 using (home_id in (select id from public.homes where owner_id=(select auth.uid())))
 with check (home_id in (select id from public.homes where owner_id=(select auth.uid())));

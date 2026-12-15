alter table public.homes
  add constraint known_locale check (locale in ('en-IN','en-GB','en-US')),
  add constraint known_zone check (timezone in ('Asia/Kolkata','Europe/London','America/New_York','UTC'));
grant update (locale, timezone) on public.homes to authenticated;

create table public.rooms (
 id uuid primary key default gen_random_uuid(),
 home_id uuid not null references public.homes on delete cascade,
 name text not null check (char_length(name) between 1 and 80 and name = btrim(name)
   and name !~ '[[:cntrl:]]' and lower(name) <> 'unassigned'),
 created_at timestamptz not null default now(),
 unique(home_id,id)
);
create unique index rooms_name on public.rooms(home_id,lower(name));

create table public.assets (
 id uuid primary key default gen_random_uuid(),
 home_id uuid not null references public.homes on delete cascade,
 room_id uuid,
 name text not null check (char_length(name) between 1 and 80 and name = btrim(name) and name !~ '[[:cntrl:]]'),
 created_at timestamptz not null default now(),
 unique(home_id,id),
 foreign key (home_id,room_id) references public.rooms(home_id,id) on delete set null (room_id)
);
create index assets_by_room on public.assets(home_id,room_id);

alter table public.rooms enable row level security;
alter table public.assets enable row level security;
revoke all on public.rooms, public.assets from public,anon,authenticated;
grant select, insert(home_id,name), update(name), delete on public.rooms to authenticated;
grant select, insert(home_id,name,room_id), update(room_id) on public.assets to authenticated;

create policy own_rooms on public.rooms for all to authenticated
 using (home_id in (select id from public.homes where owner_id=(select auth.uid())))
 with check (home_id in (select id from public.homes where owner_id=(select auth.uid())));
create policy own_assets on public.assets for all to authenticated
 using (home_id in (select id from public.homes where owner_id=(select auth.uid())))
 with check (home_id in (select id from public.homes where owner_id=(select auth.uid())));

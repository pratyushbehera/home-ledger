alter table public.assets
  add column status text not null default 'active' check (status in ('active','repair','archived')),
  add column lifecycle_version integer not null default 0 check (lifecycle_version >= 0);

create table public.lifecycle (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null,
  asset_id uuid not null,
  version integer not null check (version > 0),
  previous_status text not null,
  next_status text not null,
  effective_on date not null check (effective_on between date '0001-01-01' and date '9999-12-31'),
  reason text,
  created_at timestamptz not null default now(),
  foreign key(home_id,asset_id) references public.assets(home_id,id) on delete cascade,
  unique(home_id,asset_id,version),
  check ((previous_status,next_status) in (
    ('active','repair'),('repair','active'),('active','archived'),
    ('repair','archived'),('archived','active'))),
  check (case when next_status='archived' then reason is not null and
    reason in ('sold','donated','disposed','lost','other') else reason is null end)
);
alter table public.lifecycle enable row level security;
revoke all on public.lifecycle from public,anon,authenticated;
grant select on public.lifecycle to authenticated;
create policy read_history on public.lifecycle for select to authenticated
 using (home_id in (select id from public.homes where owner_id=(select auth.uid())));

-- No client grants on status, version or event writes. Serialize changes per asset.
create function public.transition_asset(
  target uuid, expected_version integer, destination text,
  archive_reason text default null, archive_date date default null
) returns void language plpgsql security definer set search_path = '' as $$
declare
  current_item public.assets%rowtype;
  today date;
  event_day date;
begin
  select a.* into current_item from public.assets a
    join public.homes h on h.id=a.home_id
    where a.id=target and h.owner_id=auth.uid() for update of a;
  if not found then raise insufficient_privilege; end if;
  if expected_version is distinct from current_item.lifecycle_version then
    raise exception 'Stale version' using errcode='40001';
  end if;
  select (now() at time zone h.timezone)::date into today from public.homes h where h.id=current_item.home_id;
  if (destination='archived') is distinct from (archive_date is not null) then
    raise check_violation;
  end if;
  event_day := coalesce(archive_date,today);
  if event_day > today or event_day < current_item.purchased_on or exists (
    select from public.lifecycle where home_id=current_item.home_id and asset_id=target
      and version=expected_version and effective_on>event_day
  ) then raise check_violation; end if;
  insert into public.lifecycle(home_id,asset_id,version,previous_status,next_status,effective_on,reason)
    values(current_item.home_id,target,expected_version+1,current_item.status,destination,event_day,archive_reason);
  update public.assets set status=destination,lifecycle_version=expected_version+1 where id=target;
end;
$$;
revoke all on function public.transition_asset(uuid,integer,text,text,date) from public,anon,authenticated;
grant execute on function public.transition_asset(uuid,integer,text,text,date) to authenticated;

create function public.check_history_dates() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.purchased_on is not null and exists (
    select from public.lifecycle where home_id=new.home_id and asset_id=new.id
    and version=1 and effective_on < new.purchased_on
  ) then raise check_violation; end if;
  return new;
end;
$$;
revoke all on function public.check_history_dates() from public,anon,authenticated;
create trigger check_history_dates before update of purchased_on on public.assets
  for each row execute function public.check_history_dates();

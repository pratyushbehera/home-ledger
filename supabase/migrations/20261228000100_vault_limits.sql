-- One counter per household and operation, shared across server instances.
create table public.vault_usage (
  home_id uuid not null references public.homes(id) on delete cascade,
  operation text not null check (operation in ('read','write')),
  started_at timestamptz not null default now(),
  used integer not null check (used between 1 and 120),
  primary key(home_id,operation)
);
alter table public.vault_usage enable row level security;
-- No client policy. Only the owner-checked function may consume a slot.
revoke all on public.vault_usage from public,anon,authenticated;
grant select,update on public.vault_usage to service_role;

create function public.take_vault_slot(h uuid,op text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  ceiling integer := case op when 'read' then 120 when 'write' then 30 end;
  cutoff timestamptz := now() - interval '1 minute';
begin
  if ceiling is null or not exists (
    select from public.homes where id=h and owner_id=auth.uid() and not purging
  ) then raise insufficient_privilege; end if;
  insert into public.vault_usage as v(home_id,operation,used) values(h,op,1)
  on conflict(home_id,operation) do update set
    used=case when v.started_at<=cutoff then 1 else v.used+1 end,
    started_at=case when v.started_at<=cutoff then now() else v.started_at end
  where v.started_at<=cutoff or v.used<ceiling;
  return found;
end;
$$;
revoke all on function public.take_vault_slot(uuid,text) from public,anon,authenticated;
grant execute on function public.take_vault_slot(uuid,text) to authenticated;

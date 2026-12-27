-- Client roles only have column-specific write grants. These flags are server-owned.
alter table public.homes add column purging boolean not null default false;
alter table public.assets add column purging boolean not null default false;
create index documents_cleanup on public.documents(changed_at) where state <> 'ready';

create function public.guard_purge() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='homes' then
   if old.purging then raise insufficient_privilege; end if;
 elsif tg_table_name in ('assets','rooms') then
   if tg_table_name='assets' and tg_op='UPDATE' then
     if old.purging then raise insufficient_privilege; end if;
   end if;
   if exists(select from public.homes where id=new.home_id and purging) then
     raise insufficient_privilege;
   end if;
   perform 1 from public.homes where id=new.home_id and not purging for share;
   if not found then raise insufficient_privilege; end if;
 else
   perform 1 from public.assets where id=new.asset_id and home_id=new.home_id and not purging for share;
   if not found then raise insufficient_privilege; end if;
 end if;
 return new;
end;
$$;
revoke all on function public.guard_purge() from public, anon, authenticated;
create trigger freeze_home before update on public.homes for each row execute function public.guard_purge();
create trigger freeze_room before insert or update on public.rooms for each row execute function public.guard_purge();
create trigger freeze_asset before insert or update on public.assets for each row execute function public.guard_purge();
create trigger freeze_document before insert on public.documents for each row execute function public.guard_purge();
create trigger freeze_warranty before insert or update on public.warranties for each row execute function public.guard_purge();
create trigger freeze_task before insert or update on public.tasks for each row execute function public.guard_purge();
-- Leave FK-driven receipt clearing available during storage cleanup.
create trigger freeze_service before insert or update of title,performed_on,cost_minor on public.services for each row execute function public.guard_purge();

create function public.begin_purge(actor uuid,h uuid,a uuid,expected integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.homes where id=h and owner_id=actor for update;
 if not found then raise insufficient_privilege; end if;
 if a is not null then
   perform 1 from public.assets where home_id=h and id=a and status='archived'
    and lifecycle_version=expected for update;
   if not found then raise insufficient_privilege; end if;
 else
   perform 1 from public.assets where home_id=h for update;
 end if;
 -- Do not race a writer between reservation and object creation.
 if exists(select from public.documents where home_id=h and (a is null or asset_id=a)
     and state='pending' and changed_at >= now()-interval '24 hours') then
   raise exception 'Upload outstanding' using errcode='P0001';
 end if;
 update public.assets set purging=true where home_id=h and (a is null or id=a) and not purging;
 if a is null then
   update public.homes set purging=true where id=h and not purging;
 end if;
 update public.documents set state='deleting',changed_at=now()
   where home_id=h and (a is null or asset_id=a) and state<>'deleting';
end;
$$;
create function public.finish_purge(actor uuid,h uuid,a uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.homes where id=h and owner_id=actor and (a is not null or purging) for update;
 if not found or exists(select from public.documents where home_id=h and (a is null or asset_id=a)) then
   raise insufficient_privilege;
 end if;
 delete from public.assets where home_id=h and purging and (a is null or id=a);
 -- Keep the frozen home until Auth deletion succeeds, allowing a safe retry.
end;
$$;
revoke all on function public.begin_purge(uuid,uuid,uuid,integer),public.finish_purge(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.begin_purge(uuid,uuid,uuid,integer),public.finish_purge(uuid,uuid,uuid) to service_role;

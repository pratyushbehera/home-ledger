-- Read-only catalog gate on a migrated disposable/local instance.
begin read only;
do $$
declare t record; p record;
begin
  for t in select oid,relname,relrowsecurity from pg_class
    where relnamespace='public'::regnamespace and relkind in ('r','p')
  loop
    if not t.relrowsecurity or has_any_column_privilege('anon',t.oid,'SELECT,INSERT,UPDATE,REFERENCES')
      or has_table_privilege('anon',t.oid,'DELETE,TRUNCATE,TRIGGER')
      or has_table_privilege('authenticated',t.oid,'TRUNCATE,TRIGGER')
    then raise exception 'Unsafe table permissions on %',t.relname; end if;
  end loop;
  for p in select oid,proname,prosecdef,proconfig from pg_proc where pronamespace='public'::regnamespace
  loop
    if has_function_privilege('anon',p.oid,'EXECUTE')
      or (has_function_privilege('authenticated',p.oid,'EXECUTE') and
        p.proname not in ('schedule_task','record_service','transition_asset','take_vault_slot'))
      or (p.prosecdef and not coalesce('search_path=""'=any(p.proconfig),false))
    then raise exception 'Unexpected routine privileges on %',p.proname; end if;
  end loop;
  if has_any_column_privilege('authenticated','public.vault_usage','SELECT,INSERT,UPDATE')
    or has_table_privilege('authenticated','public.vault_usage','DELETE')
    or has_column_privilege('authenticated','public.homes','owner_id','UPDATE')
    or has_column_privilege('authenticated','public.assets','purging','UPDATE')
    or has_column_privilege('authenticated','public.documents','digest','SELECT')
    or not exists(select from storage.buckets where id='vault' and not public)
    or not exists(select from pg_policies where schemaname='storage' and tablename='objects'
      and policyname='vault_server_only' and permissive='RESTRICTIVE')
  then raise exception 'Private records or storage permissions changed'; end if;
end;
$$;
rollback;

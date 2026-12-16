insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('vault','vault',false,5242880,array['image/jpeg','image/png','application/pdf']);

-- Browser roles cannot access objects directly, including by known path.
create policy vault_server_only on storage.objects as restrictive for all to anon, authenticated
 using (bucket_id <> 'vault') with check (bucket_id <> 'vault');

create table public.documents (
 id uuid primary key default gen_random_uuid(),
 home_id uuid not null,
 asset_id uuid not null,
 request_id uuid not null,
 kind text not null check (kind in ('Invoice','Warranty','Photo')),
 mime text not null check (mime in ('image/jpeg','image/png','application/pdf')),
 bytes integer not null check (bytes between 1 and 5242880),
 digest text not null check (digest ~ '^[a-f0-9]{64}$'),
 state text not null default 'pending' check (state in ('pending','ready','deleting')),
 created_at timestamptz not null default now(),
 changed_at timestamptz not null default now(),
 unique(home_id,request_id),
 foreign key(home_id,asset_id) references public.assets(home_id,id)
);
create index documents_asset on public.documents(home_id,asset_id);
alter table public.documents enable row level security;
revoke all on public.documents from public,anon,authenticated;
grant select(id,home_id,asset_id,kind,mime,bytes,created_at,state) on public.documents to authenticated;
grant select,insert,update,delete on public.documents to service_role;
create policy read_ready_documents on public.documents for select to authenticated
 using (state='ready' and home_id in (select id from public.homes where owner_id=(select auth.uid())));

-- Lock the asset before counting pending, ready and deleting slots.
create function public.reserve_document(h uuid,a uuid,r uuid,k text,m text,b integer,d text)
returns public.documents language plpgsql security invoker set search_path='' as $$
declare doc public.documents;
begin
 perform 1 from public.assets where home_id=h and id=a for update;
 if not found then raise insufficient_privilege; end if;
 select * into doc from public.documents where home_id=h and request_id=r;
 if found then
   if doc.asset_id<>a or doc.digest<>d or doc.kind<>k or doc.state='deleting' then
     raise check_violation;
   end if;
   return doc;
 end if;
 if (select count(*) from public.documents where home_id=h and asset_id=a)>=5 then
   raise exception 'Vault full' using errcode='P0001';
 end if;
 insert into public.documents(home_id,asset_id,request_id,kind,mime,bytes,digest)
 values(h,a,r,k,m,b,d) returning * into doc;
 return doc;
end;
$$;
revoke all on function public.reserve_document(uuid,uuid,uuid,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.reserve_document(uuid,uuid,uuid,text,text,integer,text) to service_role;
